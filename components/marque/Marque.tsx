/** Formes relevées au pixel près sur le logo d'origine (coordonnées du fichier 1536 × 1024). */
export const TRAIT_1 = "M174 361.5 636 265 584 347Z";
export const TRAIT_2 = "M233 436 565 378 521 449Z";
const F = "M491 551 663 264Q687 226 730 226H1030L974 298.5H757L718 362H923L859 444.5H667L602 551Z";
const A = "M808 551 1060 226H1172L1304 551H959L1021 467H1170L1108 313 923 551Z";

/** Les deux traits rouges du logo : repère devant les titres. */
export function Traits({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="174 265 462 184" className={`traits shrink-0 ${className}`} fill="currentColor">
      <path d={TRAIT_1} />
      <path d={TRAIT_2} />
    </svg>
  );
}

/** Monogramme FA au trait fin, en filigrane. */
export function Monogramme({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="488 223 820 331" className={className} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path vectorEffect="non-scaling-stroke" d={F} />
      <path vectorEffect="non-scaling-stroke" d={A} />
    </svg>
  );
}

/** Bord de section coupé : `className` porte la couleur du bloc du dessus. */
export function Bord({ className = "", ou = "62%" }: { className?: string; ou?: string }) {
  return <div aria-hidden className={`bord ${className}`} style={{ ["--ou" as string]: ou }} />;
}
