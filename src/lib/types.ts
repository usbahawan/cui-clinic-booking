export type Role = "student" | "staff";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

/** Resource A of Variant 3: a clinic slot. */
export type Slot = {
  id: number;
  title: string;
  doctor: string;
  room: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
};

export type SlotPage = {
  data: Slot[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

/** Resource B of Variant 3: an appointment. */
export type Booking = {
  id: number;
  resourceId: number;
  studentId: number;
  studentName: string;
  reason: string;
  status: BookingStatus;
  createdAt: string;
  resource: Omit<Slot, "available">;
};
