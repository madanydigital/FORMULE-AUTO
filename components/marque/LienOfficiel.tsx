import { ArrowUpRight } from "lucide-react";

/** Lien discret vers une fiche de l'administration. */
export function LienOfficiel({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 py-1 font-semibold underline decoration-rouge decoration-2 underline-offset-5 transition-colors hover:text-rouge"
    >
      {children}
      <ArrowUpRight aria-hidden className="size-4 shrink-0" />
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  );
}
