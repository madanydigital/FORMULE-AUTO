import { Car, HandCoins, KeyRound, Motorbike } from "lucide-react";

/** Chaque mot a son icône : les clés qu'on reçoit, l'argent qu'on touche, la voiture, le deux-roues. */
const MOTS = [
  { mot: "Achat", Icone: KeyRound },
  { mot: "Vente", Icone: HandCoins },
  { mot: "Voitures", Icone: Car },
  { mot: "Motos et scooters", Icone: Motorbike },
];

/** Nombre pair : la piste avance de sa moitié, qui doit rester plus large que l'écran. */
const COPIES = Array.from({ length: 10 }, (_, n) => n);

/** Bande défilante discrète, décorative : ces mots figurent déjà dans la page. */
export function Bande() {
  return (
    <div aria-hidden className="bande overflow-hidden border-t border-white/12 bg-noir text-white/70">
      <div className="bande-piste flex h-14 w-max items-center">
        {COPIES.map((n) => (
          <ul key={n} className="flex items-center">
            {MOTS.map(({ mot, Icone }) => (
              <li key={mot} className="titre flex items-center gap-3 px-7 text-base whitespace-nowrap uppercase">
                <Icone className="size-6 shrink-0 text-rouge" />
                {mot}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
