import { NextResponse } from "next/server";
import { getSlots } from "@/lib/api-client";
import { withLogging } from "@/lib/route-handler";

/** Every slot, for the drop-down in the booking form. */
export const GET = withLogging(async (_request, { correlationId }) =>
  NextResponse.json(await getSlots({ limit: 100 }, correlationId)),
);
