import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-client";
import { relay, requireRole, withLogging } from "@/lib/route-handler";

export const GET = withLogging(async (request, { correlationId }) => {
  const user = await requireRole(request, "staff");
  if (user instanceof NextResponse) return user;

  return relay(await apiFetch("/bookings", { token: user.accessToken, correlationId }));
});
