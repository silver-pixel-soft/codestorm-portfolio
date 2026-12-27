import React, { type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "icon";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, className, variant = "primary", size = "md", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-all duration-300 ease-out focus:outline-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none";

    const variants = {
      primary:
        "btn-shimmer bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white shadow-[0_0_24px_rgba(34,211,238,0.28)] hover:shadow-[0_0_36px_rgba(34,211,238,0.5),0_0_16px_rgba(99,102,241,0.45)] hover:scale-[1.03] active:scale-[0.97] border border-cyan-300/30",
      secondary:
        "bg-white/[0.04] border border-white/[0.14] text-white hover:bg-cyan-500/10 hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.16)] hover:scale-[1.02] active:scale-[0.98] backdrop-blur-md",
      ghost: "text-slate-300 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-xl",
      icon: "bg-white/[0.05] border border-white/10 backdrop-blur-md text-white hover:bg-cyan-500/20 hover:border-cyan-400/50",
    };

    const sizes = {
      sm: "px-4 py-2 text-xs rounded-full gap-2",
      md: "px-6 py-2.5 text-sm rounded-full gap-2",
      lg: "px-8 py-3.5 text-base rounded-full gap-2",
      icon: "w-11 h-11 rounded-full",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
