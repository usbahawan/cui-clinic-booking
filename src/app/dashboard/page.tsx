import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = { title: "My appointments" };

type Props = { searchParams: Promise<{ slot?: string | string[] }> };

/** The server checks the session, then the <Dashboard> Client Component loads the bookings with TanStack Query. */
export default async function DashboardPage({ searchParams }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard");
  if (session.user.role === "staff") redirect("/staff"); // staff do not have bookings of their own

  const { slot } = await searchParams;

  return (
    <>
      <h1 className="font-narrow text-5xl font-extrabold">My appointments</h1>
      <Dashboard initialSlotId={typeof slot === "string" ? slot : undefined} />
    </>
  );
}
