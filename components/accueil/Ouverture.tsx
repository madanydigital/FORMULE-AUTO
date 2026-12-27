import { Logo } from "@/components/ui/Logo";
import { TRAIT_1, TRAIT_2 } from "@/components/marque/Marque";

/** Ouverture : les deux traits filent, le logo se révèle par la coupe. Visible seulement sous html[data-ouverture]. */
export function Ouverture() {
  return (
    <div aria-hidden className="ouverture">
      <div className="ouverture-logo">
        <Logo sizes="480px" />
        {/* Même cadrage que le fichier du logo : les traits tombent exactement à leur place */}
        <svg viewBox="88 210 1372 594" className="absolute inset-0 size-full overflow-visible" fill="#f01123">
          <path className="ouverture-trait" d={TRAIT_1} />
          <path className="ouverture-trait" d={TRAIT_2} />
        </svg>
      </div>
    </div>
  );
}
