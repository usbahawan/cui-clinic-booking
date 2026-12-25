"use client";

import Link from "next/link";
import { shortDate } from "@/lib/format";
import { UNSAVED_ID, useMyBookings } from "@/lib/use-bookings";
import { StatusStamp } from "./status-stamp";

export function BookingList() {
  const { data: bookings, isPending, isError, error, refetch, isFetching } = useMyBookings();

  if (isPending) {
    return (
      <div role="status" className="grid gap-4">
        <span className="sr-only">Loading your appointments</span>
        {[1, 2].map((row) => <div key={row} className="h-32 animate-pulse bg-paper motion-reduce:animate-none" />)}
      </div>
    );
  }

  if (isError && !bookings) {
    return (
      <div role="alert" className="panel grid justify-items-start gap-4 p-6">
        <div>
          <p className="text-xl font-semibold">Your appointments could not be loaded</p>
          <p>{error.message}</p>
        </div>
        <button onClick={() => refetch()} disabled={isFetching} className="btn btn-line">Try again</button>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="panel p-6">
        <p className="text-xl font-semibold">No appointments yet</p>
        <p>
          Fill in the form to book one, or{" "}
          <Link href="/resources" className="font-semibold text-green underline underline-offset-4">look at the slots</Link> first.
        </p>
      </div>
    );
  }

  return (
    <ul aria-label="My appointments" className="grid gap-4">
      {bookings.map(({ id, resource, reason, status }) => (
        <li key={id} className={`slip ${id === UNSAVED_ID ? "opacity-60" : ""}`}>
          <div className="slip-stub">
            <span className="slip-time">{resource.startTime}</span>
            <span className="mt-2 font-semibold">{shortDate(resource.date)}</span>
          </div>
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 py-5">
            <div className="min-w-0">
              <h3 className="text-xl">{resource.title}</h3>
              <p>{resource.doctor}, <span className="text-soft">{resource.room}</span></p>
              <p className="mt-2 wrap-anywhere">{reason}</p>
            </div>
            {id === UNSAVED_ID ? <span className="text-soft">Saving…</span> : <StatusStamp status={status} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
