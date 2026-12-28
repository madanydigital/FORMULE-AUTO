import { ArrowUpRight } from "lucide-react";
import type { documents } from "@/data/documents";

/** Lien vers un formulaire ou un site officiel. */
export function CarteDocument({ document: d }: { document: (typeof documents)[number] }) {
  return (
    <a href={d.url} target="_blank" rel="noopener noreferrer" className="carte group relative flex h-full gap-5 overflow-hidden bg-fond p-6 sm:p-8">
      <span
        aria-hidden
        className="absolute inset-y-0 -left-[60%] w-1/2 origin-bottom-left -skew-x-[31.5deg] bg-ligne transition-transform duration-500 ease-coupe group-hover:translate-x-[500%] group-hover:duration-700"
      />
      <span className="relative min-w-0 flex-1">
        <span className="block font-bold text-rouge">{d.reference}</span>
        <span className="titre mt-1.5 block text-xl sm:text-2xl">{d.title}</span>
        <span className="mt-2 block text-gris">{d.detail}</span>
        <span className="mt-4 block text-[0.95rem] break-words">{d.source}</span>
      </span>
      <ArrowUpRight
        aria-hidden
        className="relative size-7 shrink-0 transition-transform duration-300 ease-pose group-hover:translate-x-1 group-hover:-translate-y-1"
      />
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  );
}
