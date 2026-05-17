import * as React from "react"
import { cn } from "../../lib/utils"

export interface BadgeProps {
  className?: string;
  children?: React.ReactNode;
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "danger" | "info";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2",
        {
          "border-transparent bg-rose-100 text-rose-800": variant === "default",
          "border-transparent bg-stone-100 text-stone-800": variant === "secondary",
          "border-stone-200 text-stone-950": variant === "outline",
          "border-transparent bg-emerald-100 text-emerald-800": variant === "success",
          "border-transparent bg-amber-100 text-amber-800": variant === "warning",
          "border-transparent bg-red-100 text-red-800": variant === "danger",
          "border-transparent bg-sky-100 text-sky-800": variant === "info",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
