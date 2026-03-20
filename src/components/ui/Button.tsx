"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-[#C2690A] active:bg-[#A85A08] focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2",
  secondary:
    "bg-surface text-text-primary border border-border hover:border-[#D6D3D1] hover:bg-[#F5F5F4] active:bg-[#E7E5E4] focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2",
  ghost:
    "bg-transparent text-text-secondary hover:text-text-primary hover:bg-[#F5F5F4] active:bg-[#E7E5E4] focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", className = "", children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center h-10 px-4 rounded-sm font-semibold text-sm transition-all duration-normal ease-out active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus:outline-none ${variantClasses[variant]} ${className}`}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
