import { Phone } from "lucide-react";
import { telHref } from "@/lib/format";

/** Bouton d'appel toujours visible en bas de l'écran sur mobile. */
export function MobileCallBar() {
  return (
    <div className="sur-noir fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-noir px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden">
      <a
        href={telHref}
        className="flex h-[calc(var(--barre)-1rem-1px)] items-center justify-center gap-3 bg-white text-lg font-bold text-noir active:bg-ligne"
      >
        <Phone aria-hidden className="size-5 text-rouge" />
        Appeler
      </a>
    </div>
  );
}
