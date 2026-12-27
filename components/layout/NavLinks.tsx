"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/data/navigation";

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
            className="group relative block px-4 py-3 font-semibold whitespace-nowrap text-white/80 transition-colors duration-200 hover:text-white aria-[current=page]:text-white"
          >
            {item.label}
            <span
              aria-hidden
              className="absolute inset-x-4 bottom-1.5 h-1 origin-left -skew-x-[31.5deg] scale-x-0 bg-rouge transition-transform duration-300 ease-coupe group-hover:scale-x-100 group-aria-[current=page]:scale-x-100"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
