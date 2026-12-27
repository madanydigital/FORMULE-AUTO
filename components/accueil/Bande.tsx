import { Traits } from "@/components/marque/Marque";

const MOTS = ["Achat", "Vente", "Véhicules d’occasion", "Villefontaine"];

/** Bande défilante discrète, décorative : ces mots figurent déjà dans le titre. */
export function Bande() {
  return (
    <div aria-hidden className="bande overflow-hidden border-t border-white/12 bg-noir text-white/70">
      <div className="bande-piste flex h-14 w-max items-center">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <ul key={n} className="flex items-center">
            {MOTS.map((m) => (
              <li key={m} className="titre flex items-center text-base whitespace-nowrap uppercase">
                <span className="px-7">{m}</span>
                <Traits className="w-7 text-rouge" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
