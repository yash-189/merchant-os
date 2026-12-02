import { cn } from "@/lib/utils";

export type DotTone = "purple" | "green" | "blue" | "amber" | "muted";

const TONE_MAP: Record<DotTone, { dot: string; text: string }> = {
  purple: {
    dot: "bg-indigo-600 dark:bg-indigo-400",
    text: "text-indigo-700 dark:text-indigo-300",
  },
  green: {
    dot: "bg-emerald-600 dark:bg-emerald-400",
    text: "text-emerald-700 dark:text-emerald-300",
  },
  blue: {
    dot: "bg-sky-600 dark:bg-sky-400",
    text: "text-sky-700 dark:text-sky-300",
  },
  amber: {
    dot: "bg-amber-600 dark:bg-amber-400",
    text: "text-amber-700 dark:text-amber-300",
  },
  muted: {
    dot: "bg-neutral-500 dark:bg-neutral-400",
    text: "text-neutral-600 dark:text-neutral-300",
  },
};

interface DotStatusProps {
  label: string;
  tone: DotTone;
}

export function DotStatus({ label, tone }: DotStatusProps) {
  const style = TONE_MAP[tone];
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-xs leading-4.5">
      <span className={cn("size-1.5 shrink-0 rounded-full", style.dot)} />
      <span className={style.text}>{label}</span>
    </span>
  );
}
