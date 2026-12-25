import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-client";
import { withLogging } from "@/lib/route-handler";

export const dynamic = "force-dynamic";

export const GET = withLogging(async (_request, { correlationId }) => {
  const apiUp = await apiFetch("/resources?limit=1", { correlationId }).then(
    (response) => response.ok,
    () => false,
  );

  return NextResponse.json(
    {
      status: apiUp ? "healthy" : "unhealthy",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { api: apiUp ? "up" : "down" },
    },
    { status: apiUp ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
});
