import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { getToken, type GetTokenParams } from "next-auth/jwt";
import { redirect } from "next/navigation";
import { StatusButtons } from "@/components/status-buttons";
import { StatusStamp } from "@/components/status-stamp";
import { apiFetch } from "@/lib/api-client";
import { CORRELATION_HEADER } from "@/lib/correlation";
import { shortDate } from "@/lib/format";
import type { Booking } from "@/lib/types";

// SSR: private data that staff act on, so it is read again on every request and never cached.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Manage appointments" };

/** Checks the role here on the server too. If the middleware is ever changed or skipped, no staff data leaks. */
async function requireStaff() {
  const request = { headers: await headers(), cookies: await cookies() };
  const token = await getToken({ req: request as unknown as GetTokenParams["req"] });
  if (!token) redirect("/login?callbackUrl=/staff");
  if (token.role !== "staff") redirect("/forbidden");
  return token;
}

export default async function StaffPage() {
  const { accessToken } = await requireStaff();
  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;

  const response = await apiFetch("/bookings", { token: accessToken, correlationId });
  if (!response.ok) throw new Error(`Booking API answered ${response.status}`);
  const { data: bookings } = (await response.json()) as { data: Booking[] };
  const waiting = bookings.filter((booking) => booking.status === "pending").length;

  return (
    <>
      <h1 className="font-narrow text-5xl font-extrabold">Manage appointments</h1>
      <p className="mt-2 text-soft">
        {waiting === 0 ? "Nothing is waiting for you" : `${waiting} waiting to be confirmed`}
      </p>

      <ul aria-label="All appointments" className="panel mt-8 divide-y divide-line">
        {bookings.map(({ id, resource, studentName, reason, status }) => (
          <li key={id} className="grid items-center gap-x-6 gap-y-3 px-5 py-5 md:grid-cols-[7rem_1fr_7rem_14rem]">
            <div>
              <p className="font-narrow text-3xl leading-none font-extrabold tabular-nums">{resource.startTime}</p>
              <p className="mt-1">{shortDate(resource.date)}</p>
            </div>
            <div className="min-w-0">
              <h2 className="text-lg">{studentName}</h2>
              <p>{resource.title} with {resource.doctor}</p>
              <p className="wrap-anywhere text-soft">{reason}</p>
            </div>
            <div><StatusStamp status={status} /></div>
            <StatusButtons bookingId={id} status={status} about={`appointment of ${studentName} at ${resource.startTime}`} />
          </li>
        ))}
        {bookings.length === 0 && <li className="px-5 py-10 text-center">No student has booked yet.</li>}
      </ul>
    </>
  );
}
