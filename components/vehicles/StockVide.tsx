import { Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/lib/format";

/** Message affiché tant qu'aucun véhicule n'est en ligne. */
export function StockVide() {
  return (
    <div data-vu className="monte relative isolate grid overflow-hidden bg-white lg:grid-cols-[1.25fr_1fr]">
      <div className="p-7 sm:p-12 lg:py-20">
        <h3 className="titre text-2xl text-balance sm:text-3xl">Aucun véhicule en ligne pour le moment</h3>
        <p className="mt-4 max-w-lg text-lg text-gris">
          Nos véhicules sont visibles sur place, à Villefontaine. Appelez-nous pour savoir ce qui est disponible.
        </p>
      </div>
      <div className="sur-noir relative flex flex-col items-start justify-center gap-5 p-7 text-white sm:p-12 lg:pl-32">
        {/* Le bord gauche suit l'angle du F, quelle que soit la hauteur */}
        <span aria-hidden className="absolute inset-y-0 -right-60 left-0 -z-10 origin-bottom-left bg-noir max-lg:-left-60 lg:-skew-x-[31.5deg]" />
        <ButtonLink href={telHref} icon={Phone}>
          Appeler
        </ButtonLink>
      </div>
    </div>
  );
}
