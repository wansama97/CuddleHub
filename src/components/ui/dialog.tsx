import * as React from "react"
import { cn } from "../../lib/utils"
import { X } from "lucide-react"

interface DialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div 
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-sm transition-opacity" 
        onClick={() => onOpenChange?.(false)}
      />
      <div className="relative z-50 w-full max-w-lg overflow-hidden bg-white shadow-2xl sm:rounded-3xl animate-in fade-in zoom-in-95 duration-200">
        {children}
      </div>
    </div>
  )
}

export function DialogTrigger({ asChild, children, ...props }: any) {
  return <>{children}</>
}

export function DialogContent({ className, children, ...props }: any) {
  return <div className={cn("relative", className)} {...props}>{children}</div>
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)} {...props} />
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 p-6 bg-stone-50/50 border-t border-stone-100", className)} {...props} />
}

export function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-xl font-bold leading-none tracking-tight", className)} {...props} />
}

export function DialogDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-stone-500", className)} {...props} />
}

export function DialogClose({ onClick, className }: { onClick?: () => void, className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn("absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-all", className)}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Close</span>
    </button>
  )
}
