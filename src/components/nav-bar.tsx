import Link from "next/link";
import { NavLinks } from "./nav-links";

export function NavBar() {
  return (
    <header className="border-b-4 border-green bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6">
        <Link href="/" className="py-2 font-narrow text-2xl font-extrabold text-green">
          CUI Clinic
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
