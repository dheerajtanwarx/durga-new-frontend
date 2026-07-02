"use client";

import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "gold";
type Size = "sm" | "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2 font-sans font-medium tracking-wide " +
  "transition-all duration-500 ease-lux disabled:pointer-events-none disabled:opacity-45 " +
  "focus-visible:outline-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-burgundy text-ivory hover:bg-burgundy-deep shadow-card hover:shadow-lift hover:-translate-y-0.5",
  gold:
    "bg-gold text-charcoal hover:bg-gold-light shadow-goldglow hover:-translate-y-0.5",
  outline:
    "border border-charcoal/25 text-charcoal hover:border-burgundy hover:text-burgundy bg-transparent",
  ghost: "text-charcoal hover:text-burgundy bg-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-5 text-[0.78rem]",
  md: "h-12 px-7 text-[0.82rem]",
  lg: "h-14 px-9 text-[0.86rem]",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  withArrow?: boolean;
  className?: string;
  children: ReactNode;
}

interface ButtonAsButton extends CommonProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> {
  href?: undefined;
}
interface ButtonAsLink extends CommonProps {
  href: string;
}

type ButtonProps = ButtonAsButton | ButtonAsLink;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", withArrow = false, className, children, ...props },
  ref,
) {
  const classes = cn(base, variants[variant], sizes[size], className);

  const inner = (
    <>
      <span className="relative z-10">{children}</span>
      {withArrow && (
        <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-500 ease-lux group-hover:translate-x-1" />
      )}
    </>
  );

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button ref={ref} className={classes} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
});
