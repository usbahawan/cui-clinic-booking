import "server-only";
import { CORRELATION_HEADER } from "./correlation";
import { logger } from "./logger";
import type { Slot, SlotPage } from "./types";

type ApiOptions = {
  method?: string;
  token?: string;
  body?: unknown;
  correlationId?: string;
  revalidate?: number;
};

/** The only place that talks to the booking API. It runs on the server, so the token never reaches the browser. */
export async function apiFetch(path: string, options: ApiOptions = {}): Promise<Response> {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) throw new Error("API_BASE_URL is not set");

  const { method = "GET", token, body, correlationId, revalidate } = options;
  const log = correlationId ? logger.child({ correlationId }) : logger;
  const startedAt = Date.now();

  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  if (correlationId) headers[CORRELATION_HEADER] = correlationId;

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
      ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }),
    });
    log.info({ method, path, status: response.status, durationMs: Date.now() - startedAt }, "api call finished");
    return response;
  } catch (error) {
    log.error({ method, path, err: error, durationMs: Date.now() - startedAt }, "api call failed");
    throw error;
  }
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`Booking API answered ${response.status}`);
  return response.json();
}

export async function getSlots(
  query: { page?: number; limit?: number; q?: string },
  correlationId?: string,
): Promise<SlotPage> {
  const params = new URLSearchParams({
    page: String(query.page ?? 1),
    limit: String(query.limit ?? 6),
    q: query.q ?? "",
  });
  return readJson(await apiFetch(`/resources?${params}`, { correlationId }));
}

/** Returns null for an unknown id, so the page can show the 404. */
export async function getSlot(id: string, revalidate: number): Promise<Slot | null> {
  const response = await apiFetch(`/resources/${encodeURIComponent(id)}`, { revalidate });
  if (response.status === 404) return null;
  return (await readJson<{ data: Slot }>(response)).data;
}
