import type { BookingStatus } from "@/lib/types";

const COLOURS: Record<BookingStatus, string> = {
  pending: "text-amber",
  confirmed: "text-blue",
  completed: "text-green",
  cancelled: "text-stamp",
};

export function StatusStamp({ status }: { status: BookingStatus }) {
  return <span className={`stamp capitalize ${COLOURS[status]}`}>{status}</span>;
}
