import { isLive } from "@/lib/seo";
import type { Vehicle } from "@/lib/types";

/** Version de test : photos d'exemple, qui ne sont pas des véhicules en vente. Retirées dès que NEXT_PUBLIC_SITE_LIVE vaut "true". */
export const apercu = !isLive;

const vide = { annee: null, kilometrage: null, boite: null, prix: null, exemple: true };
export const vehiculesExemple: Vehicle[] = [
  { ...vide, id: "exemple-bmw", marque: "BMW", modele: "M3", carburant: null },
  { ...vide, id: "exemple-audi", marque: "Audi", modele: "A3 Sportback", carburant: "Hybride rechargeable" },
  { ...vide, id: "exemple-megane", marque: "Renault", modele: "Mégane", carburant: "Diesel" },
];
export const photosExemple: Record<string, string> = {
  accueil: "/demo/bmw.webp",
  vendre: "/demo/audi.jpg",
  "exemple-bmw": "/demo/bmw.webp",
  "exemple-audi": "/demo/audi.jpg",
  "exemple-megane": "/demo/megane.jpg",
};
