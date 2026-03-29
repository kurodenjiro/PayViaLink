import Link from "next/link";

export function BrandMark() {
  return (
    <Link href="/" className="inline-flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-black/8 bg-[#101817] shadow-soft">
        <div className="absolute inset-x-1 inset-y-2 rounded-full bg-accent/90 blur-lg" />
        <div className="relative h-5 w-5 rounded-full border border-white/20 bg-white/10" />
      </div>
      <div>
        <div className="text-base font-semibold tracking-[-0.03em] text-ink sm:text-lg">
          Stark Stealth Address
        </div>
        <div className="text-[11px] uppercase tracking-[0.28em] text-muted">
          PIVY-style links on Starknet
        </div>
      </div>
    </Link>
  );
}
