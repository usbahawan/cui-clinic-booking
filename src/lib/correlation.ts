export const CORRELATION_HEADER = "x-correlation-id";

/**
 * Reuse the caller's ID when it is safe to log, otherwise create one.
 * The pattern stops anyone from injecting long or multi-line text into the logs.
 */
export function resolveCorrelationId(incoming: string | null): string {
  return incoming && /^[\w.-]{1,64}$/.test(incoming) ? incoming : crypto.randomUUID();
}
