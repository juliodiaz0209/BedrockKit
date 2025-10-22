import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-background disabled:pointer-events-none disabled:opacity-50 min-h-[44px]",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:from-primary-600 hover:to-accent-600 hover-lift-glow shadow-lg shadow-primary-500/20 hover:shadow-xl hover:shadow-primary-500/30",
        destructive: "bg-status-error text-white hover:bg-status-error/90 hover-lift-glow shadow-lg shadow-status-error/20",
        outline: "border border-primary-500 text-primary-500 bg-transparent hover:bg-primary-500/10 hover:border-primary-400 focus-visible-ring",
        secondary: "bg-surface-elevated text-text-primary hover:bg-surface-elevated/80 border border-border-primary hover-lift-glow",
        ghost: "hover:bg-surface-elevated/50 hover:text-text-primary text-text-secondary",
        link: "text-primary-500 underline-offset-4 hover:underline hover:text-primary-400",
        neon: "bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:from-primary-600 hover:to-accent-600 neon-glow hover-lift-glow shadow-lg shadow-primary-500/20",
      },
      size: {
        default: "h-11 px-6 py-3",
        sm: "h-9 px-4 py-2 text-xs",
        lg: "h-12 px-8 py-3 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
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
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
