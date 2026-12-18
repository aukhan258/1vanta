import Link from "next/link";
import type { ReactNode } from "react";

type MarketingButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "text";
  className?: string;
};

export default function MarketingButton({
  href,
  children,
  variant = "primary",
  className = "",
}: MarketingButtonProps) {
  return (
    <Link
      className={`marketing-button marketing-button-${variant}${className ? ` ${className}` : ""}`}
      href={href}
    >
      {children}
    </Link>
  );
}
