export const SALES_CHANNEL_COLORS = {
  primary: "var(--foreground)",
  indigo: "var(--byewind-indigo)",
  sky: "var(--byewind-sky)",
  mint: "var(--byewind-mint)",
} as const;

export function formatMillions(value: number) {
  if (value === 0) return "0";
  return `${Math.round(value / 1_000_000)}M`;
}
