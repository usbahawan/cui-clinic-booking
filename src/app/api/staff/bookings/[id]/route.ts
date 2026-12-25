import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { jsonError, relay, requireRole, withLogging } from "@/lib/route-handler";

const statusSchema = z.object({ status: z.enum(["confirmed", "completed", "cancelled"]) });

export const PATCH = withLogging<{ id: string }>(async (request, { correlationId, params }) => {
  const user = await requireRole(request, "staff");
  if (user instanceof NextResponse) return user;

  const input = statusSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError(422, "Unknown status");

  const upstream = await apiFetch(`/bookings/${encodeURIComponent(params.id)}/status`, {
    method: "PATCH",
    token: user.accessToken,
    body: input.data,
    correlationId,
  });
  if (upstream.ok) revalidatePath("/resources/[id]", "page"); // cancelling frees the slot
  return relay(upstream);
});
