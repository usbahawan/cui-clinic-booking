/** An error answer from our own Route Handlers, with the message the API sent. */
export class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "RequestError";
  }
}

export async function requestJson<T>(url: string, options?: { method: string; body: unknown }): Promise<T> {
  const response = await fetch(url, {
    method: options?.method ?? "GET",
    headers: { "content-type": "application/json" },
    body: options ? JSON.stringify(options.body) : undefined,
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new RequestError(response.status, body?.message ?? "Something went wrong. Please try again.");
  return body;
}
