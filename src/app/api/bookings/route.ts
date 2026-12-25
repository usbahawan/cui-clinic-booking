import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-client";
import { bookingSchema, fieldErrors } from "@/lib/booking-schema";
import { jsonError, relay, requireRole, withLogging } from "@/lib/route-handler";

export const GET = withLogging(async (request, { correlationId }) => {
  const user = await requireRole(request, "student");
  if (user instanceof NextResponse) return user;

  return relay(await apiFetch("/bookings/mine", { token: user.accessToken, correlationId }));
});

export const POST = withLogging(async (request, { log, correlationId }) => {
  const user = await requireRole(request, "student");
  if (user instanceof NextResponse) return user;

  const input = bookingSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError(422, "Please check the form", fieldErrors(input.error));

  const { resourceId } = input.data;
  const upstream = await apiFetch("/bookings", {
    method: "POST",
    token: user.accessToken,
    body: input.data,
    correlationId,
  });

  if (upstream.status === 409) log.warn({ resourceId }, "booking conflict");
  // Availability changed (or our copy was old), so rebuild that ISR page now instead of after 60 seconds.
  if (upstream.ok || upstream.status === 409) revalidatePath(`/resources/${resourceId}`);
  return relay(upstream);
});
