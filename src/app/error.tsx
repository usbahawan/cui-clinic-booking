"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { MessagePage } from "@/components/message-page";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  // refresh() asks the server for the data again, reset() then draws the page again.
  const tryAgain = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <MessagePage title="The clinic system is not answering">
      <p>Your appointments are safe. Wait a moment and try again.</p>
      <button onClick={tryAgain} className="btn btn-solid">Try again</button>
    </MessagePage>
  );
}
