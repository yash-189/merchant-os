import { cn } from "@/lib/utils";

interface MerchantOSLogoProps {
  className?: string;
}

export function MerchantOSLogo({ className }: MerchantOSLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <rect
        x="7"
        y="7.5"
        width="5"
        height="8"
        rx="2"
        className="fill-background"
      />
      <rect x="7" y="17" width="5" height="6" rx="2" fill="#A8C5DA" />
      <rect x="13.5" y="10" width="5" height="7" rx="2" fill="#95A4FC" />
      <circle cx="16" cy="21" r="2.2" fill="#BAEDBD" />
      <rect
        x="20"
        y="7.5"
        width="5"
        height="8"
        rx="2"
        className="fill-background"
      />
      <rect x="20" y="17" width="5" height="6" rx="2" fill="#A8C5DA" />
    </svg>
  );
}
