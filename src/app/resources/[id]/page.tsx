import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Availability } from "@/components/slot-card";
import { getSlot, getSlots } from "@/lib/api-client";
import { longDate } from "@/lib/format";

// ISR: served from cache and rebuilt at most once a minute. A booking rebuilds it straight away (revalidatePath).
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

/** Build the known slots ahead of time. If the API is off during the build, pages are made on first visit. */
export async function generateStaticParams() {
  const slots = await getSlots({ limit: 100 }).catch(() => null);
  return slots?.data.map((slot) => ({ id: String(slot.id) })) ?? [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slot = await getSlot((await params).id, revalidate);
  return { title: slot ? `${slot.title}, ${slot.startTime}` : "Slot not found" };
}

export default async function SlotPage({ params }: Props) {
  const slot = await getSlot((await params).id, revalidate);
  if (!slot) notFound();

  return (
    <>
      <Link href="/resources" className="font-semibold text-green underline-offset-4 hover:underline">
        All clinic slots
      </Link>

      <article className="slip mt-5 grid-cols-1 max-sm:[mask:none] sm:grid-cols-[var(--stub)_1fr]">
        <div className="slip-stub max-sm:border-r-0 max-sm:border-b-2">
          <span className="slip-time">{slot.startTime}</span>
          <span className="mt-2 font-semibold">to {slot.endTime}</span>
        </div>
        <div className="px-6 py-8 sm:px-10">
          <h1 className="font-narrow text-5xl font-extrabold">{slot.title}</h1>
          <Availability available={slot.available} />
          <p className="mt-5 max-w-prose text-lg">{slot.description}</p>
          <dl className="mt-7 grid gap-x-10 gap-y-4 border-t border-line pt-6 sm:grid-cols-3">
            <Detail label="Day" value={longDate(slot.date)} />
            <Detail label="Doctor" value={slot.doctor} />
            <Detail label="Where" value={slot.room} />
          </dl>
          <div className="mt-8">
            {slot.available ? (
              <Link href={`/dashboard?slot=${slot.id}`} className="btn btn-solid">Book this slot</Link>
            ) : (
              <Link href={`/resources?q=${encodeURIComponent(slot.title)}`} className="btn btn-line">
                Find another time
              </Link>
            )}
          </div>
        </div>
      </article>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-soft">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
