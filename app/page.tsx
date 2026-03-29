import { BrandMark } from "@/components/brand-mark";
import { CreateLinkForm } from "@/components/create-link-form";

export const dynamic = "force-dynamic";

const callouts = [
  {
    eyebrow: "Receiver privacy",
    title: "Recovery material never leaves the browser",
    body: "The app derives recipient meta keys locally, then sends only the public keys to the backend to power the shared pay page.",
  },
  {
    eyebrow: "Sender simplicity",
    title: "Simple checkout, sponsored execution",
    body: "The sender sees a clean payment sheet while Starkzap handles the gasless Starknet execution path behind the scenes.",
  },
];

const steps = [
  {
    title: "Create recipient meta keys",
    body: "Generate a local recovery secret and optional PIN in the browser.",
  },
  {
    title: "Share one pay page",
    body: "Every incoming payment on the shared page gets a brand-new one-time stealth address.",
  },
  {
    title: "Unlock stealth claims",
    body: "Use the same recovery secret later to decrypt notes and derive matching stealth keys locally.",
  },
];

const proofs = [
  "Public meta keys only",
  "Fresh stealth receiver every payment",
  "Gasless Starkzap checkout",
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_18%_16%,rgba(24,169,137,0.18),transparent_24%),radial-gradient(circle_at_84%_10%,rgba(18,26,28,0.1),transparent_18%),linear-gradient(180deg,rgba(255,255,255,0.35),transparent)]" />
        <div className="absolute inset-x-8 top-24 h-[60rem] bg-grid-fade bg-[size:80px_80px] opacity-[0.14] [mask-image:linear-gradient(180deg,rgba(0,0,0,0.75),transparent_85%)]" />
      </div>
      <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-5 pb-16 pt-5 sm:px-8 lg:px-10">
        <header className="mb-10 flex items-center justify-between rounded-full border border-black/5 bg-white/60 px-4 py-3 shadow-soft backdrop-blur sm:px-5">
          <BrandMark />
          <div className="rounded-full border border-accent/15 bg-accent-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">
            Stealth checkout MVP
          </div>
        </header>

        <section className="flex flex-1 flex-col gap-10 pt-4">
          <div className="panel relative overflow-hidden rounded-[40px] p-7 shadow-float sm:p-8 lg:p-10">
            <div className="pointer-events-none absolute -right-16 top-6 h-52 w-52 rounded-full bg-accent/12 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-white/70 blur-3xl" />

            <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
              <div className="space-y-6">
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-muted">
                  Stealth payment links on Starknet
                </p>
                <div className="space-y-4">
                  <h1 className="max-w-4xl font-display text-5xl leading-[0.9] tracking-[-0.055em] text-ink sm:text-6xl lg:text-[6.2rem]">
                    Stark Stealth Address
                  </h1>
                  <p className="text-balance max-w-2xl text-lg leading-8 text-muted">
                    A demo-ready Starknet payment link app inspired by PIVY&apos;s
                    meta-key model. The sender gets a clean gasless checkout, while
                    the receiver gets a fresh one-time stealth address for every
                    payment.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {proofs.map((proof) => (
                    <div
                      key={proof}
                      className="rounded-full border border-black/8 bg-white/80 px-4 py-2 text-sm text-ink shadow-soft"
                    >
                      {proof}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 self-start">
                <div className="rounded-[28px] border border-black/8 bg-white/80 p-5 shadow-soft">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                    Sender flow
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-ink">
                    No wallet
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    One amount field, one pay button, one sponsored execution path.
                  </p>
                </div>
                <div className="rounded-[28px] border border-accent/20 bg-accent-soft p-5 shadow-soft">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-accent">
                    Privacy model
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-[-0.03em] text-ink">
                    Fresh stealth receiver every payment
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    The shared pay page stays stable while the destination never does.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-4 xl:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
              <div className="grid gap-4">
                {callouts.map((callout) => (
                  <article
                    key={callout.title}
                    className="rounded-[30px] border border-black/8 bg-white/78 p-6 shadow-soft"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                      {callout.eyebrow}
                    </p>
                    <h2 className="mt-4 max-w-sm text-2xl font-semibold tracking-[-0.04em] text-ink">
                      {callout.title}
                    </h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
                      {callout.body}
                    </p>
                  </article>
                ))}
              </div>

              <div className="rounded-[32px] border border-black/8 bg-[#fbfaf6] p-5 shadow-soft sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                      Flow
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-ink">
                      Three steps, one private payment surface
                    </h2>
                  </div>
                  <div className="rounded-full border border-black/8 bg-white px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-muted">
                    Receiver journey
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {steps.map((step, index) => (
                    <article
                      key={step.title}
                      className="rounded-[26px] border border-black/8 bg-white p-5 transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-black/8 bg-[#fbfaf6] text-sm font-semibold text-ink">
                        0{index + 1}
                      </div>
                      <h3 className="mb-3 max-w-[13rem] text-[1.6rem] font-semibold leading-[1.05] tracking-[-0.04em] text-ink">
                        {step.title}
                      </h3>
                      <p className="max-w-[16rem] text-sm leading-6 text-muted">
                        {step.body}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[1120px]">
            <div>
              <CreateLinkForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
