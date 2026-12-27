import type { Vehicle } from "@/lib/types";

/** Aperçu local (.env.local) : photos d'exemple, qui ne sont pas des véhicules en vente. Bloqué sur Vercel. */
export const apercu = process.env.NEXT_PUBLIC_APERCU === "true" && !process.env.VERCEL;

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
