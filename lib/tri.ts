import { formatKm, formatPrice } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

/** Ce qu'il faut savoir d'un véhicule pour le filtrer et le classer. */
export type Triable = Pick<Vehicle, "id" | "genre" | "annee" | "kilometrage" | "carburant" | "boite" | "prix">;

/** Filtres de la page Acheter : ces noms sont aussi ceux de l'adresse (/acheter?carburant=Diesel). */
export type Filtre = "genre" | "carburant" | "boite" | "prix" | "km" | "tri";
export type Choix = Record<Filtre, string>;
type Option = { valeur: string; nom: string };

const DEUX_ROUES = "Moto ou scooter";
const genre = (v: Triable) => (v.genre === "Voiture" ? "Voiture" : DEUX_ROUES);

const croissant = (champ: "prix" | "kilometrage" | "annee", sens: 1 | -1) => (a: Triable, b: Triable) => {
  const [x, y] = [a[champ], b[champ]];
  // Une valeur « à compléter » passe toujours en dernier
  if (x === null || y === null) return Number(x === null) - Number(y === null);
  return (x - y) * sens;
};
const tris: Record<string, { nom: string; comparer: (a: Triable, b: Triable) => number }> = {
  "prix-croissant": { nom: "Prix croissant", comparer: croissant("prix", 1) },
  "prix-decroissant": { nom: "Prix décroissant", comparer: croissant("prix", -1) },
  "km-croissant": { nom: "Km croissant", comparer: croissant("kilometrage", 1) },
  "km-decroissant": { nom: "Km décroissant", comparer: croissant("kilometrage", -1) },
  "annee-decroissante": { nom: "Plus récents", comparer: croissant("annee", -1) },
  "annee-croissante": { nom: "Plus anciens", comparer: croissant("annee", 1) },
};

const valeurs = (liste: (string | null)[]): Option[] => [...new Set(liste)].filter((x) => x !== null).map((x) => ({ valeur: x, nom: x }));
/** Paliers utiles : chacun retient au moins un véhicule de plus que le précédent, sans les retenir tous. */
const paliers = (liste: (number | null)[], pas: number[], nom: (n: number) => string): Option[] => {
  const connus = liste.filter((n) => n !== null);
  const compte = (p: number) => connus.filter((n) => n <= p).length;
  return pas.filter((p, i) => compte(p) > (i ? compte(pas[i - 1]) : 0) && compte(p) < connus.length).map((p) => ({ valeur: String(p), nom: nom(p) }));
};
const PRIX = [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12500, 15000, 20000, 25000, 30000, 40000, 50000];
const KM = [10000, 25000, 50000, 75000, 100000, 125000, 150000, 175000, 200000, 250000, 300000];

/** Les listes suivent le stock : aucun choix qui n'existe pas chez Formule Auto. */
export const optionsDuStock = (stock: Triable[]): Record<Filtre, { nom: string; tous: string; options: Option[] }> => ({
  genre: { nom: "Type", tous: "Tous", options: valeurs(stock.map(genre)) },
  carburant: { nom: "Moteur", tous: "Tous", options: valeurs(stock.map((v) => v.carburant)) },
  boite: { nom: "Boîte", tous: "Toutes", options: valeurs(stock.map((v) => v.boite)) },
  prix: { nom: "Prix max", tous: "Tous", options: paliers(stock.map((v) => v.prix), PRIX, formatPrice) },
  km: { nom: "Km max", tous: "Tous", options: paliers(stock.map((v) => v.kilometrage), KM, formatKm) },
  tri: { nom: "Trier par", tous: "Sélection", options: Object.entries(tris).map(([valeur, { nom }]) => ({ valeur, nom })) },
});

/** Identifiants des véhicules retenus, dans l'ordre demandé. */
export function trier(stock: Triable[], c: Choix): string[] {
  const retenus = stock.filter(
    (v) =>
      (!c.genre || genre(v) === c.genre) &&
      (!c.carburant || v.carburant === c.carburant) &&
      (!c.boite || v.boite === c.boite) &&
      (!c.prix || (v.prix !== null && v.prix <= Number(c.prix))) &&
      (!c.km || (v.kilometrage !== null && v.kilometrage <= Number(c.km))),
  );
  return (c.tri ? retenus.sort(tris[c.tri].comparer) : retenus).map((v) => v.id);
}
