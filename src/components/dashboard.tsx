"use client";

import { useSlots } from "@/lib/use-bookings";
import { BookingForm } from "./booking-form";
import { BookingList } from "./booking-list";

export function Dashboard({ initialSlotId }: { initialSlotId?: string }) {
  const slots = useSlots();

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[23rem_1fr]">
      {slots.data ? (
        <BookingForm slots={slots.data} initialSlotId={initialSlotId} />
      ) : (
        <div className="panel min-h-80 p-6">
          <h2 className="text-2xl">Book a slot</h2>
          {slots.isError ? (
            <div role="alert" className="mt-3 grid justify-items-start gap-4">
              <p>{slots.error.message}</p>
              <button onClick={() => slots.refetch()} className="btn btn-line">Try again</button>
            </div>
          ) : (
            <p role="status" className="mt-3 text-soft">Loading the clinic slots…</p>
          )}
        </div>
      )}
      <BookingList />
    </div>
  );
}
