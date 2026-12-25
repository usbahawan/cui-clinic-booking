import Link from "next/link";
import { MessagePage } from "@/components/message-page";

export default function NotFound() {
  return (
    <MessagePage code="404" title="We could not find that page">
      <p>The slot may have been removed, or the address has a typing mistake.</p>
      <Link href="/resources" className="btn btn-solid">See all clinic slots</Link>
    </MessagePage>
  );
}
