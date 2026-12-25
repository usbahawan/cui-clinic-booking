"use client";

import { useState, type FormEvent } from "react";
import { bookingSchema, fieldErrors, type BookingErrors } from "@/lib/booking-schema";
import { shortDate } from "@/lib/format";
import type { Slot } from "@/lib/types";
import { useCreateBooking } from "@/lib/use-bookings";

export function BookingForm({ slots, initialSlotId = "" }: { slots: Slot[]; initialSlotId?: string }) {
  const [slotId, setSlotId] = useState(initialSlotId);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const booking = useCreateBooking();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    booking.reset();

    const slot = slots.find((candidate) => String(candidate.id) === slotId);
    const input = bookingSchema.safeParse({ resourceId: slot?.id, reason });
    if (!input.success || !slot) {
      setErrors(input.success ? {} : fieldErrors(input.error));
      return;
    }

    setErrors({});
    booking.mutate(
      { slot, reason: input.data.reason },
      {
        onSuccess: () => {
          setSlotId("");
          setReason("");
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="panel grid gap-5 p-6">
      <h2 className="text-2xl">Book a slot</h2>

      <div className="grid gap-1.5">
        <label htmlFor="slot" className="font-semibold">Clinic slot</label>
        <select
          id="slot"
          value={slotId}
          onChange={(event) => setSlotId(event.target.value)}
          aria-invalid={Boolean(errors.resourceId)}
          aria-describedby="slot-error"
          className="field"
        >
          <option value="">Choose a time</option>
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {shortDate(slot.date)}, {slot.startTime}: {slot.title}{slot.available ? "" : " (taken)"}
            </option>
          ))}
        </select>
        <FieldError id="slot-error" message={errors.resourceId} />
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="reason" className="font-semibold">Reason for your visit</label>
        <textarea
          id="reason"
          rows={3}
          maxLength={200}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-invalid={Boolean(errors.reason)}
          aria-describedby="reason-error"
          placeholder="For example: fever since Monday"
          className="field"
        />
        <FieldError id="reason-error" message={errors.reason} />
      </div>

      <button disabled={booking.isPending} className="btn btn-solid">
        {booking.isPending ? "Booking…" : "Book appointment"}
      </button>

      {booking.isError && (
        <div role="alert" className="border-l-4 border-stamp bg-stamp/10 px-4 py-3">
          <p className="font-bold text-stamp">{booking.error.message}</p>
          <p>Your appointment was not booked. Choose another time or try again.</p>
        </div>
      )}
      {booking.isSuccess && (
        <p role="status" className="border-l-4 border-green bg-stub px-4 py-3 font-semibold">
          Booked. The clinic will confirm it soon.
        </p>
      )}
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return <p id={id} className="font-semibold text-stamp empty:hidden">{message}</p>;
}
