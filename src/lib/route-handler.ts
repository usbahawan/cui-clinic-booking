import { NextResponse, type NextRequest } from "next/server";
import { getToken, type JWT } from "next-auth/jwt";
import { CORRELATION_HEADER, resolveCorrelationId } from "./correlation";
import { logger, type Logger } from "./logger";
import type { Role } from "./types";

export type HandlerContext<P> = { log: Logger; correlationId: string; params: P };

export const jsonError = (status: number, message: string, errors?: object) =>
  NextResponse.json({ message, ...(errors && { errors }) }, { status });

/** Gives a Route Handler a logger that carries the correlation ID, and logs how the request ended. */
export function withLogging<P = object>(
  handler: (request: NextRequest, context: HandlerContext<P>) => Promise<Response>,
) {
  return async (request: NextRequest, route: { params: Promise<P> }): Promise<Response> => {
    const startedAt = Date.now();
    const correlationId = resolveCorrelationId(request.headers.get(CORRELATION_HEADER));
    const log = logger.child({ correlationId });

    let response: Response;
    try {
      response = await handler(request, { log, correlationId, params: await route.params });
    } catch (error) {
      log.error({ err: error }, "request failed");
      response = jsonError(502, "The booking service is not responding. Please try again in a minute.");
    }

    const summary = {
      method: request.method,
      path: request.nextUrl.pathname,
      status: response.status,
      durationMs: Date.now() - startedAt,
    };
    log.info(summary, "request completed");
    return response;
  };
}

/** Role check on the server. Every protected handler calls this, whatever the middleware did before. */
export async function requireRole(request: NextRequest, role: Role): Promise<JWT | NextResponse> {
  const token = await getToken({ req: request });
  if (!token) return jsonError(401, "Please log in first");
  if (token.role !== role) return jsonError(403, `Only ${role} accounts can do this`);
  return token;
}

/** Passes the API's status and body on to the browser unchanged. */
export async function relay(upstream: Response): Promise<NextResponse> {
  return NextResponse.json(await upstream.json(), { status: upstream.status });
}
