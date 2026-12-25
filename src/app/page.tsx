import type { Metadata } from "next";
import Link from "next/link";
import { StatusStamp } from "@/components/status-stamp";

// SSG: nothing here depends on the user or on live data. The build fails if that ever changes.
export const dynamic = "error";

export const metadata: Metadata = { title: { absolute: "CUI Clinic Booking" } };

const CLINICS = ["General check-up", "Eye test", "Dental check", "Counselling session", "Physiotherapy"];

const STEPS = [
  { status: "pending", text: "You picked a slot. Nobody else can take it while the clinic looks at your request." },
  { status: "confirmed", text: "Staff accepted it. Come to the room on the slip five minutes early." },
  { status: "completed", text: "You were seen. The visit stays in your list so you can look it up later." },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="grid items-center gap-10 py-4 lg:grid-cols-[1.1fr_1fr] lg:py-12">
        <div>
          <h1 className="font-narrow text-5xl leading-none font-extrabold sm:text-7xl">
            See the campus doctor between lectures
          </h1>
          <p className="mt-5 max-w-prose text-xl">
            Choose a free time at the CUI clinic, say why you are coming, and follow your appointment until it is
            done. No waiting in line for a token.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/resources" className="btn btn-solid">Browse clinic slots</Link>
            <Link href="/dashboard" className="btn btn-line">My appointments</Link>
          </div>
        </div>

        <figure className="lg:rotate-2">
          <div className="slip">
            <div className="slip-stub py-10">
              <span className="slip-time">10:30</span>
              <span className="mt-2 font-semibold">to 11:00</span>
            </div>
            <div className="px-6 py-8">
              <p className="text-2xl font-bold">Eye test</p>
              <p className="mt-1">Dr. Fatima Noor</p>
              <p className="text-soft">Clinic Room 2</p>
              <p className="mt-5 border-t border-line pt-4">Cannot read the board from the back row</p>
              <p className="mt-4 -rotate-3"><StatusStamp status="confirmed" /></p>
            </div>
          </div>
          <figcaption className="mt-3 text-soft">An example of an appointment slip</figcaption>
        </figure>
      </section>

      <div className="mt-10 grid gap-10 border-t-2 border-line pt-10 lg:grid-cols-[1.1fr_1fr]">
        <section>
          <h2 className="text-2xl">What happens after you book</h2>
          <ol className="mt-5 grid gap-5">
            {STEPS.map(({ status, text }) => (
              <li key={status} className="grid gap-x-5 gap-y-1 sm:grid-cols-[7rem_1fr]">
                <span><StatusStamp status={status} /></span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-2xl">Go straight to a clinic</h2>
          <ul className="mt-3 divide-y divide-line">
            {CLINICS.map((clinic) => (
              <li key={clinic}>
                <Link
                  href={`/resources?q=${encodeURIComponent(clinic)}`}
                  className="block py-2.5 font-semibold text-green underline-offset-4 hover:underline"
                >
                  {clinic}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
