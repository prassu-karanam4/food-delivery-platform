"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-brand text-white shadow-soft hover:shadow-glow hover:brightness-105 active:brightness-95",
  secondary:
    "bg-primary-light text-primary hover:bg-primary/15 active:bg-primary/20",
  outline:
    "border border-border bg-transparent text-dark hover:border-primary hover:text-primary",
  ghost: "bg-transparent text-dark hover:bg-dark/5",
  danger: "bg-error text-white hover:brightness-105 active:brightness-95",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-xl",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-[3.25rem] px-7 text-base gap-2 rounded-2xl",
  icon: "h-11 w-11 rounded-xl",
};

/**
 * Primary interactive control used across the app.
 * Wraps framer-motion for a subtle press micro-interaction.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const motionProps: HTMLMotionProps<"button"> = {
      whileTap: { scale: disabled || isLoading ? 1 : 0.97 },
      transition: { duration: 0.12 },
    };

    return (
      <motion.button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-semibold whitespace-nowrap",
          "transition-colors duration-150 ease-out",
          "disabled:opacity-50 disabled:pointer-events-none",
          fullWidth && "w-full",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...motionProps}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {children}
        {!isLoading && rightIcon}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
