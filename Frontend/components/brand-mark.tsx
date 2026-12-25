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

export function BrandMark({ className, iconClassName, size = "md" }: BrandMarkProps) {
  const s = sizeStyles[size]
  return (
    <span
      aria-hidden="true"
      className={cn(
        "brand-tile inline-flex shrink-0 items-center justify-center",
        s.box,
        className,
      )}
    >
      <JiggiBuilding className={cn(s.icon, "jiggi-nudge", iconClassName)} />
    </span>
  )
}
