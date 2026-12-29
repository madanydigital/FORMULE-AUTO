import { Car, Motorbike } from "lucide-react";

const RACHETES = [
  { nom: "Voitures", Icone: Car },
  { nom: "Motos et scooters", Icone: Motorbike },
];

/** Ce que Formule Auto rachète, sur fond noir : accueil et page Vendre. */
export function Rachat({ className = "" }: { className?: string }) {
  return (
    <ul aria-label="Nous rachetons" className={`flex flex-wrap gap-x-8 gap-y-3 ${className}`}>
      {RACHETES.map(({ nom, Icone }) => (
        <li key={nom} className="titre flex items-center gap-3 text-lg sm:text-xl">
          <Icone aria-hidden className="size-7 shrink-0 text-rouge-vif" strokeWidth={1.75} />
          {nom}
        </li>
      ))}
    </ul>
  );
}
