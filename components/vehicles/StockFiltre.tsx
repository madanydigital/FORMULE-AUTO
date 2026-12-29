"use client";

import { Phone, RotateCcw } from "lucide-react";
import { useSyncExternalStore } from "react";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { telHref } from "@/lib/format";
import { type Choix, type Filtre, optionsDuStock, type Triable, trier } from "@/lib/tri";

/* Les choix vivent dans l'adresse : on les retrouve en revenant d'une fiche, et on peut partager le lien. */
const abonnes = new Set<() => void>();
function abonner(f: () => void) {
  abonnes.add(f);
  window.addEventListener("popstate", f);
  return () => {
    abonnes.delete(f);
    window.removeEventListener("popstate", f);
  };
}
function ecrire(p: URLSearchParams) {
  window.history.replaceState(null, "", p.size ? `?${p}` : window.location.pathname);
  abonnes.forEach((f) => f());
}

/** Filtres et tri de la page Acheter. Les cartes restent dans la page, masquées ou déplacées. */
export function StockFiltre({ vehicules }: { vehicules: { donnees: Triable; carte: React.ReactNode }[] }) {
  const adresse = useSyncExternalStore(abonner, () => window.location.search, () => "");
  const stock = vehicules.map((v) => v.donnees);
  const listes = optionsDuStock(stock);
  const noms = Object.keys(listes) as Filtre[];
  const demande = new URLSearchParams(adresse);
  // Une valeur inconnue dans l'adresse est ignorée
  const choix = Object.fromEntries(noms.map((f) => [f, listes[f].options.find((o) => o.valeur === demande.get(f))?.valeur ?? ""])) as Choix;
  const retenus = trier(stock, choix);
  const actif = noms.some((f) => choix[f]);

  function changer(filtre: Filtre, valeur: string) {
    const p = new URLSearchParams(window.location.search);
    if (valeur) p.set(filtre, valeur);
    else p.delete(filtre);
    ecrire(p);
  }
  const effacer = () => ecrire(new URLSearchParams());

  const ordre = [...retenus, ...stock.map((v) => v.id).filter((id) => !retenus.includes(id))];
  return (
    <>
      <form role="search" aria-label="Filtrer les véhicules" onSubmit={(e) => e.preventDefault()} className="bg-white p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
          {noms.map((f) => (
            <div key={f} className="min-w-0">
              <label htmlFor={`filtre-${f}`} className="mb-1.5 block font-semibold">
                {listes[f].nom}
              </label>
              <select
                id={`filtre-${f}`}
                value={choix[f]}
                onChange={(e) => changer(f, e.target.value)}
                className={`champ px-3! text-ellipsis ${choix[f] ? "border-noir! font-bold" : ""}`}
              >
                <option value="">{listes[f].tous}</option>
                {listes[f].options.map((o) => (
                  <option key={o.valeur} value={o.valeur}>
                    {o.nom}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-x-6">
          <p role="status" className="font-bold">
            {retenus.length === 0 ? "Aucun véhicule" : `${retenus.length} véhicule${retenus.length > 1 ? "s" : ""}`}
          </p>
          {actif && (
            <button type="button" onClick={effacer} className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:text-rouge hover:underline">
              <RotateCcw aria-hidden className="size-4.5" />
              Tout effacer
            </button>
          )}
        </div>
      </form>

      {retenus.length === 0 && (
        <div className="apparait mt-6 bg-white p-7 sm:p-12">
          <h3 className="titre text-2xl sm:text-3xl">Aucun véhicule ne correspond</h3>
          <p className="mt-4 max-w-lg text-lg text-gris">Essayez avec moins de filtres, ou appelez-nous pour nous dire ce que vous cherchez.</p>
          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row">
            <ButtonLink href={telHref} icon={Phone}>
              Appeler
            </ButtonLink>
            <button type="button" onClick={effacer} className={buttonClasses("noir")}>
              Tout effacer
            </button>
          </div>
        </div>
      )}
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-8 lg:grid-cols-3 lg:gap-8">
        {ordre.map((id) => (
          <li key={id} data-vu className="monte" hidden={!retenus.includes(id)}>
            {vehicules.find((v) => v.donnees.id === id)?.carte}
          </li>
        ))}
      </ul>
    </>
  );
}
