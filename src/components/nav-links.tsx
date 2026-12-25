"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * A Client Component on purpose: reading the session on the server in the layout
 * would make every page dynamic, and the static pages would be lost.
 */
export function NavLinks() {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();

  const links = [{ href: "/resources", label: "Clinic slots" }];
  if (session?.user.role === "staff") links.push({ href: "/staff", label: "Manage appointments" });
  else links.push({ href: "/dashboard", label: "My appointments" });

  async function logOut() {
    queryClient.clear(); // the next person on this computer must not see these bookings
    await signOut({ callbackUrl: "/" });
  }

  return (
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 font-semibold">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname.startsWith(href) ? "page" : undefined}
          className="py-2.5 decoration-2 underline-offset-8 hover:underline aria-[current=page]:text-green aria-[current=page]:underline"
        >
          {label}
        </Link>
      ))}
      {status === "authenticated" && (
        <button onClick={logOut} className="py-2.5 text-soft decoration-2 underline-offset-8 hover:underline">
          Log out <span className="max-sm:sr-only">{session.user.name}</span>
        </button>
      )}
      {status === "unauthenticated" && (
        <Link href="/login" className="py-2.5 decoration-2 underline-offset-8 hover:underline">
          Log in
        </Link>
      )}
    </nav>
  );
}
