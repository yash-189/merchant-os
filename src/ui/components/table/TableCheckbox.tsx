import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
}

export function TableCheckbox({
  checked,
  onChange,
  ariaLabel,
}: TableCheckboxProps) {
  return (
    <span className="relative inline-flex size-4 items-center justify-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={ariaLabel}
        className={cn(
          "size-4 cursor-pointer appearance-none rounded-[4px] border transition-colors",
          checked
            ? "border-primary bg-primary"
            : "border-foreground/25 bg-transparent hover:border-foreground/45",
        )}
      />
      {checked && (
        <Check className="pointer-events-none absolute size-3 stroke-[2.5] text-primary-foreground" />
      )}
    </span>
  );
}
