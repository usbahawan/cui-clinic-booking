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
      <p className="mt-5 text-soft">
        Test accounts: <b>student1</b> or <b>staff1</b>, password <b>pass1234</b>
      </p>
    </section>
  );
}
