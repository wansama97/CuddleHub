import * as React from "react"
import { cn } from "../../lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "secondary" | "danger"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-rose-400 text-white hover:bg-rose-500 shadow-sm": variant === "default",
            "bg-stone-100 text-stone-900 hover:bg-stone-200": variant === "secondary",
            "border border-stone-200 bg-white hover:bg-stone-100 hover:text-stone-900": variant === "outline",
            "hover:bg-stone-100 hover:text-stone-900": variant === "ghost",
            "bg-red-500 text-white hover:bg-red-600 shadow-sm": variant === "danger",
            "h-10 px-4 py-2": size === "default",
            "h-8 rounded-lg px-3 text-xs": size === "sm",
            "h-12 rounded-2xl px-8": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
