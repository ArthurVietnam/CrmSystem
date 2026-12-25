import { JiggiBuilding } from "@/components/icons/jiggicons"
import { cn } from "@/lib/utils"

interface BrandMarkProps {
  className?: string
  iconClassName?: string
  size?: "sm" | "md" | "lg"
  tone?: "app" | "landing"
}

const sizeStyles = {
  sm: { box: "h-8 w-8 rounded-lg", icon: "h-4 w-4" },
  md: { box: "h-9 w-9 rounded-[10px]", icon: "h-[18px] w-[18px]" },
  lg: { box: "h-10 w-10 rounded-xl", icon: "h-5 w-5" },
}

export function BrandMark({ className, iconClassName, size = "md", tone = "app" }: BrandMarkProps) {
  const s = sizeStyles[size]
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        tone === "landing"
          ? "brand-tile"
          : "border border-emerald-400/25 bg-emerald-500 text-zinc-950 shadow-[0_1px_0_0_rgba(255,255,255,0.22)_inset,0_6px_16px_-6px_rgba(0,0,0,0.5)]",
        s.box,
        className,
      )}
    >
      <JiggiBuilding className={cn(s.icon, "jiggi-nudge", iconClassName)} />
    </span>
  )
}
