import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-caramel/12 text-caramel",
        gold: "border-transparent bg-gold/18 text-gold-d",
        secondary: "border-transparent bg-surface-2 text-ink-2",
        success: "border-transparent bg-success/15 text-success",
        warning: "border-transparent bg-gold/20 text-gold-d",
        destructive: "border-transparent bg-destructive/15 text-destructive",
        outline: "text-ink border-border-2",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
