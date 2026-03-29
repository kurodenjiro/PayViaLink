export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function normalizeAmount(value?: string | null) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  if (!/^\d+(\.\d{1,6})?$/.test(trimmed)) {
    return null;
  }

  const numericAmount = Number(trimmed);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return null;
  }

  return String(Number(trimmed));
}

export function formatAmount(value: string) {
  const numericAmount = Number(value);

  if (!Number.isFinite(numericAmount)) {
    return value;
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
    minimumFractionDigits: numericAmount % 1 === 0 ? 0 : 2,
  }).format(numericAmount);
}

export function shortenHash(hash: string) {
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}
