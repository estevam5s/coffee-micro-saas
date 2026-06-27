import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Pílula universal + active scale(0.96), assinaturas do DESIGN.md Côra
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-caramel text-white hover:bg-caramel-d hover:shadow-[0_10px_24px_rgba(138,79,43,.28)]",
        ghost: "border-[1.5px] border-border-2 text-ink hover:border-ink hover:bg-[rgba(36,27,20,.04)]",
        light: "bg-[var(--cream-on-dark)] text-espresso hover:bg-white",
        outlineLight: "border-[1.5px] border-[rgba(243,234,219,.45)] text-on-dark hover:border-on-dark hover:bg-[rgba(243,234,219,.08)]",
        gold: "bg-gold text-espresso hover:bg-gold-d",
        soft: "bg-surface-2 text-ink hover:bg-bg-2",
        destructive: "bg-destructive text-white hover:opacity-90",
      },
      size: {
        default: "h-11 px-6 text-[14.5px]",
        sm: "h-10 px-[18px] text-[13.5px]",
        lg: "h-12 px-8 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
