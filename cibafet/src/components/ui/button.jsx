import React from "react";
import { cn } from "../../lib/utils";

const buttonVariants = {
  default:
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  primary:
    "bg-brandRed text-white shadow hover:shadow-[0_0_18px_rgba(227,6,19,0.25)] hover:bg-brandRedDark",
  outline:
    "border border-gray-200 bg-white text-gray-900 hover:bg-gray-50",
};

export const Button = React.forwardRef(
  (
    { className, variant = "default", size = "md", asChild = false, ...props },
    ref
  ) => {
    const Comp = asChild ? "span" : "button";
    const sizeClasses =
      size === "lg"
        ? "h-12 px-5"
        : size === "sm"
        ? "h-8 px-3"
        : "h-11 px-4";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants.default, buttonVariants[variant], sizeClasses, className)}
        {...props}
      />
    );
  }
);

