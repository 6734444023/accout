import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "glass" | "glass-dark";
}

const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className, variant = "default", ...props }, ref) => {
        const variants = {
            default: "bg-card text-card-foreground border border-border shadow-sm",
            glass: "bg-white/20 backdrop-blur-xl border border-white/30 text-white shadow-xl",
            "glass-dark": "bg-black/20 backdrop-blur-xl border border-white/10 text-white shadow-xl",
        };

        return (
            <div
                ref={ref}
                className={cn(
                    "rounded-2xl p-6",
                    variants[variant],
                    className
                )}
                {...props}
            />
        );
    }
);
Card.displayName = "Card";

export { Card };
