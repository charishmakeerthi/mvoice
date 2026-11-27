import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-amber-600 hover:bg-amber-700 text-white shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-[0.99] border border-amber-500/40",
        destructive:
          "bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-[0.99]",
        outline:
          "border border-slate-700 bg-slate-900/90 hover:border-amber-500 hover:text-white text-slate-200",
        secondary:
          "bg-slate-800 text-slate-200 border border-slate-700/80 hover:bg-slate-700 hover:border-amber-500/40 hover:text-white",
        ghost: "hover:bg-slate-800/60 hover:text-amber-300 text-slate-400",
        link: "text-amber-400 underline-offset-4 hover:underline",
        saffron:
          "bg-amber-600 hover:bg-amber-700 text-white shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-[0.99] border border-amber-500/40",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-7 text-sm font-bold",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }
