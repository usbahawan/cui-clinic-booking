"use client";

import { getSession, signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

/** Only paths on this site are allowed, so a crafted link cannot send the user somewhere else after login. */
function safePath(path: string | null): string | null {
  if (!path) return null;
  const url = new URL(path, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : null;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");

    const result = await signIn("credentials", {
      username: form.get("username"),
      password: form.get("password"),
      redirect: false,
    }).catch(() => undefined);

    if (!result?.ok) {
      setError(
        result?.error === "CredentialsSignin"
          ? "Wrong username or password."
          : "The clinic system is not answering. Please try again in a minute.",
      );
      setBusy(false);
      return;
    }

    const session = await getSession();
    const home = session?.user.role === "staff" ? "/staff" : "/dashboard";
    // A full page load on purpose. While logged out, Next.js may have prefetched /dashboard and cached
    // the redirect to /login, and router.push() would follow that old redirect.
    window.location.assign(safePath(searchParams.get("callbackUrl")) ?? home);
  }

  return (
    <form onSubmit={handleSubmit} className="panel mt-6 grid gap-5 p-6">
      <label className="grid gap-1.5 font-semibold">
        Username
        <input name="username" autoComplete="username" autoCapitalize="none" required className="field font-normal" />
      </label>
      <label className="grid gap-1.5 font-semibold">
        Password
        <input name="password" type="password" autoComplete="current-password" required className="field font-normal" />
      </label>
      {error && <p role="alert" className="font-semibold text-stamp">{error}</p>}
      <button disabled={busy} className="btn btn-solid">{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
