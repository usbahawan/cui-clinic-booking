"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestJson } from "./browser-api";
import type { Booking, Slot, SlotPage } from "./types";

const BOOKINGS = ["bookings", "mine"];
const SLOTS = ["slots"];

/** A booking that is on screen but not yet accepted by the API gets this id. */
export const UNSAVED_ID = -1;

export const useMyBookings = () =>
  useQuery({
    queryKey: BOOKINGS,
    queryFn: async () => (await requestJson<{ data: Booking[] }>("/api/bookings")).data,
  });

export const useSlots = () =>
  useQuery({
    queryKey: SLOTS,
    queryFn: async () => (await requestJson<SlotPage>("/api/resources")).data,
  });

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slot, reason }: { slot: Slot; reason: string }) =>
      requestJson<{ data: Booking }>("/api/bookings", { method: "POST", body: { resourceId: slot.id, reason } }),

    // 1. Show the booking before the API answers, and remember the old list.
    onMutate: async ({ slot, reason }) => {
      await queryClient.cancelQueries({ queryKey: BOOKINGS });
      const previous = queryClient.getQueryData<Booking[]>(BOOKINGS);
      const unsaved: Booking = {
        id: UNSAVED_ID,
        resourceId: slot.id,
        studentId: 0,
        studentName: "",
        reason,
        status: "pending",
        createdAt: new Date().toISOString(),
        resource: slot,
      };
      queryClient.setQueryData<Booking[]>(BOOKINGS, (current = []) => [unsaved, ...current]);
      return { previous };
    },

    // 2. The API refused it (for example 409), so put the old list back.
    onError: (_error, _input, context) => queryClient.setQueryData(BOOKINGS, context?.previous),

    // 3. Either way, load the real state from the API.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: BOOKINGS }),
        queryClient.invalidateQueries({ queryKey: SLOTS }),
      ]),
  });
}
