import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";
import { logger } from "@/lib/logger";

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

/** First check on who may open a page. Staff data is checked again where it is read. */
async function route(request: NextRequest, headers: Headers): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const staffOnly = isUnder(pathname, "/staff");
  if (!staffOnly && !isUnder(pathname, "/dashboard")) return NextResponse.next({ request: { headers } });

  const token = await getToken({ req: request });
  if (!token) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }
  if (staffOnly && token.role !== "staff") {
    return NextResponse.rewrite(new URL("/forbidden", request.url), { status: 403, request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export async function middleware(request: NextRequest) {
  const correlationId = resolveCorrelationId(request.headers.get(CORRELATION_HEADER));
  const headers = new Headers(request.headers);
  headers.set(CORRELATION_HEADER, correlationId);

  logger.child({ correlationId }).info(
    { method: request.method, path: request.nextUrl.pathname },
    "request received",
  );

  const response = await route(request, headers);
  response.headers.set(CORRELATION_HEADER, correlationId);
  return response;
}

export const config = {
  runtime: "nodejs", // pino needs Node.js, not the Edge runtime
  matcher: ["/((?!_next/|icon.svg|favicon.ico).*)"],
};
