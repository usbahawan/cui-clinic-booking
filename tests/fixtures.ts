import type { Booking, Slot } from "@/lib/types";

export const slot: Slot = {
  id: 1,
  title: "Eye test",
  doctor: "Dr. Fatima Noor",
  room: "Clinic Room 2",
  description: "Vision check",
  date: "2027-01-04",
  startTime: "10:30",
  endTime: "11:00",
  available: true,
};

export const booking: Booking = {
  id: 7,
  resourceId: 2,
  studentId: 1,
  studentName: "Student One",
  reason: "Tooth pain",
  status: "confirmed",
  createdAt: "2027-01-01T08:00:00.000Z",
  resource: { ...slot, id: 2, title: "Dental check" },
};
