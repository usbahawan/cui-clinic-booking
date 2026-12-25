import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { SlotCard } from "@/components/slot-card";
import { getSlots } from "@/lib/api-client";
import { CORRELATION_HEADER } from "@/lib/correlation";

// SSR: the result depends on ?q= and ?page=, and availability must be right on every visit.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Clinic slots" };

type SearchParams = Promise<{ q?: string | string[]; page?: string | string[] }>;

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function ResourcesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).trim().slice(0, 100);
  const page = Math.max(1, Math.trunc(Number(first(params.page))) || 1);

  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;
  const { data: slots, meta } = await getSlots({ q, page }, correlationId);

  const pageLink = (target: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(target) })}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-narrow text-5xl font-extrabold">Clinic slots</h1>
          <p className="mt-2 text-soft">
            {meta.total} {meta.total === 1 ? "slot" : "slots"} {q ? `matching “${q}”` : "in the coming days"}
          </p>
        </div>
        <form action="/resources" role="search" className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">Search by clinic, doctor or room</label>
          <input id="q" name="q" type="search" defaultValue={q} key={q} placeholder="Clinic, doctor or room" className="field sm:w-72" />
          <button className="btn btn-solid">Search</button>
        </form>
      </div>

      {slots.length > 0 ? (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {slots.map((slot) => (
            <li key={slot.id}><SlotCard slot={slot} /></li>
          ))}
        </ul>
      ) : (
        <div className="panel mt-8 px-6 py-12 text-center">
          <p className="text-xl font-semibold">No slots here</p>
          <p className="mt-1 text-soft">Try a doctor&apos;s name, or a clinic such as “dental”.</p>
          <Link href="/resources" className="btn btn-line mt-5">Show all slots</Link>
        </div>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
          <PageLink href={pageLink(page - 1)} enabled={page > 1}>Previous</PageLink>
          <span>Page {page} of {meta.totalPages}</span>
          <PageLink href={pageLink(page + 1)} enabled={page < meta.totalPages}>Next</PageLink>
        </nav>
      )}
    </>
  );
}

function PageLink({ href, enabled, children }: { href: string; enabled: boolean; children: string }) {
  return enabled ? (
    <Link href={href} className="btn btn-line">{children}</Link>
  ) : (
    <span aria-disabled="true" className="btn border-line text-soft">{children}</span>
  );
}
