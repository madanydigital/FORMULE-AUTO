import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export type ButtonVariant = "rouge" | "noir" | "voile" | "blanc";

export const buttonClasses = (variant: ButtonVariant = "rouge", className = "") => `btn btn-${variant} ${className}`;

export function ButtonLink({
  href,
  variant,
  icon: Icon,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  icon?: LucideIcon;
  className?: string;
  children: React.ReactNode;
}) {
  const content = (
    <>
      {Icon && <Icon aria-hidden className="size-5 shrink-0" />}
      {children}
    </>
  );
  const classes = buttonClasses(variant, className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {content}
      {external && <span className="sr-only"> (nouvel onglet)</span>}
    </a>
  );
}
