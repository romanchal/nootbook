import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-[var(--radius-badge)] border px-2.5 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 transition-colors gap-1",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--accent-primary)] text-[var(--accent-foreground)]",
        secondary:
          "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
        destructive:
          "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-danger)]",
        outline:
          "border-[var(--border-hairline)] text-[var(--text-primary)]",
        success:
          "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-success)]",
        warning:
          "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-warning)]",
        info:
          "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-info)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
