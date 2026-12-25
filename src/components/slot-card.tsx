import Link from "next/link";
import { shortDate } from "@/lib/format";
import type { Slot } from "@/lib/types";

export function SlotCard({ slot }: { slot: Slot }) {
  return (
    <article className="slip relative h-full transition-transform hover:-translate-y-0.5">
      <div className={`slip-stub ${slot.available ? "" : "bg-page text-soft"}`}>
        <span className="slip-time">{slot.startTime}</span>
        <span className="mt-2 font-semibold">{shortDate(slot.date)}</span>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1 px-5 py-5">
        <h2 className="text-xl">
          <Link href={`/resources/${slot.id}`} className="after:absolute after:inset-0 hover:underline">
            {slot.title}
          </Link>
        </h2>
        <p>{slot.doctor}</p>
        <p className="text-soft">{slot.room}</p>
        <Availability available={slot.available} />
      </div>
    </article>
  );
}

export function Availability({ available }: { available: boolean }) {
  return available ? (
    <span className="mt-2 font-semibold text-green">Available</span>
  ) : (
    <span className="stamp mt-2 -rotate-3 text-stamp">Taken</span>
  );
}
