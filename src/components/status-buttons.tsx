"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { requestJson } from "@/lib/browser-api";
import type { BookingStatus } from "@/lib/types";

const ACTIONS: Record<BookingStatus, { status: BookingStatus; label: string }[]> = {
  pending: [{ status: "confirmed", label: "Confirm" }, { status: "cancelled", label: "Cancel" }],
  confirmed: [{ status: "completed", label: "Complete" }, { status: "cancelled", label: "Cancel" }],
  completed: [],
  cancelled: [],
};

export function StatusButtons({ bookingId, status, about }: { bookingId: number; status: BookingStatus; about: string }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");

  const change = (next: BookingStatus) =>
    startTransition(async () => {
      setError("");
      try {
        await requestJson(`/api/staff/bookings/${bookingId}`, { method: "PATCH", body: { status: next } });
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Something went wrong");
      }
      router.refresh(); // the list is a Server Component, so ask the server for it again
    });

  return (
    <div className="flex flex-wrap gap-2">
      {ACTIONS[status].map(({ status: next, label }) => (
        <button
          key={next}
          disabled={busy}
          onClick={() => change(next)}
          aria-label={`${label} ${about}`}
          className={`btn px-4 ${next === "cancelled" ? "border-stamp text-stamp hover:bg-stamp hover:text-white" : "btn-solid"}`}
        >
          {label}
        </button>
      ))}
      {error && <p role="alert" className="w-full font-semibold text-stamp">{error}</p>}
    </div>
  );
}
