/** Shared layout for the 404, 403 and error pages. */
export function MessagePage({ code, title, children }: { code?: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-xl py-12 text-center">
      {code && <p className="stamp -rotate-6 px-5 text-6xl font-extrabold text-stamp">{code}</p>}
      <h1 className="mt-8 text-3xl">{title}</h1>
      <div className="mt-3 grid justify-items-center gap-6 text-lg">{children}</div>
    </section>
  );
}
