"use client";

import { useRef, useState } from "react";

/** Deux onglets à la coupe FA. Au clavier : flèches gauche et droite. */
export function Onglets({ label, onglets }: { label: string; onglets: { id: string; label: string; contenu: React.ReactNode }[] }) {
  const [actif, setActif] = useState(onglets[0].id);
  const boutons = useRef<Record<string, HTMLButtonElement | null>>({});

  function clavier(e: React.KeyboardEvent) {
    const i = onglets.findIndex((o) => o.id === actif);
    const n = onglets.length;
    const cible = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    setActif(onglets[cible].id);
    boutons.current[onglets[cible].id]?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={label} onKeyDown={clavier} className="grid max-w-xl grid-cols-2 gap-1.5 px-5">
        {onglets.map((o) => (
          <button
            key={o.id}
            ref={(el) => {
              boutons.current[o.id] = el;
            }}
            type="button"
            role="tab"
            id={`onglet-${o.id}`}
            aria-selected={actif === o.id}
            aria-controls={`panneau-${o.id}`}
            tabIndex={actif === o.id ? 0 : -1}
            onClick={() => setActif(o.id)}
            className={`titre relative isolate h-16 text-[min(5vw,1.5rem)] transition-colors duration-200 before:absolute before:inset-0 before:-z-10 before:-skew-x-[31.5deg] before:transition-colors before:duration-200 ${
              actif === o.id ? "text-white before:bg-rouge" : "before:bg-white hover:before:bg-ligne"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      {onglets.map((o) => (
        <div key={o.id} role="tabpanel" id={`panneau-${o.id}`} aria-labelledby={`onglet-${o.id}`} hidden={actif !== o.id} className="apparait mt-8 lg:mt-12">
          {o.contenu}
        </div>
      ))}
    </>
  );
}
