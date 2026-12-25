import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md">
      <h1 className="font-narrow text-5xl font-extrabold">Log in</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </section>
  );
}
