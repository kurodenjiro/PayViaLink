import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="panel max-w-lg rounded-[32px] p-8 text-center shadow-float">
        <p className="text-xs font-semibold uppercase tracking-[0.38em] text-muted">
          Link not found
        </p>
        <h1 className="mt-4 font-display text-5xl tracking-[-0.05em] text-ink">
          This stealth link is gone.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          The payment request may have expired, restarted, or never existed in this
          in-memory MVP session.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
