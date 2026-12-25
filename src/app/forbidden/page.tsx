import type { Metadata } from "next";
import Link from "next/link";
import { MessagePage } from "@/components/message-page";

export const metadata: Metadata = { title: "Staff only" };

export default function ForbiddenPage() {
  return (
    <MessagePage code="403" title="This page is for clinic staff">
      <p>You are logged in with a student account. Your own appointments are on your page.</p>
      <Link href="/dashboard" className="btn btn-solid">My appointments</Link>
    </MessagePage>
  );
}
