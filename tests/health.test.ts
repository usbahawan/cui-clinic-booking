/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET } from "@/app/api/health/route";

process.env.API_BASE_URL = "http://api.test";
const check = () => GET(new NextRequest("http://web.test/api/health"), { params: Promise.resolve({}) });

describe("GET /api/health", () => {
  it("returns 200 when the API is up", async () => {
    global.fetch = jest.fn().mockResolvedValue(new Response("{}"));
    const response = await check();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: "healthy",
      uptime: expect.any(Number),
      timestamp: expect.any(String),
      dependencies: { api: "up" },
    });
  });

  it("returns 503 when the API is down", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("connect ECONNREFUSED"));
    const response = await check();

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ status: "unhealthy", dependencies: { api: "down" } });
  });
});
