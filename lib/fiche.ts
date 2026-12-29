import { type Boite, boites, type Carburant, carburants, type Genre, genres } from "@/lib/types";

/** Une ligne de la table « vehicules » (supabase/installation.sql). */
export type Ligne = {
  id: string;
  statut: "en_ligne" | "vendu";
  a_la_une: boolean;
  genre: Genre;
  marque: string;
  modele: string;
  version: string | null;
  annee: number | null;
  kilometrage: number | null;
  carburant: Carburant | null;
  boite: Boite | null;
  cylindree: string | null;
  prix: number | null;
  a_debattre: boolean;
  sur_rendez_vous: boolean;
  annonce: string | null;
  description: string | null;
  equipements: string[];
  details: [string, string][];
  historique: [string, string][];
  historique_source: string | null;
  photos: string[];
  cadrage: number;
  photo_entiere: boolean;
};

/** Ligne « nom, valeur » du formulaire. `libre` : le nom se modifie aussi. */
export type Detail = { nom: string; valeur: string; libre?: boolean };

/** Le formulaire tel qu'il est rempli : du texte, converti au moment d'enregistrer. */
export type Saisie = {
  genre: Genre;
  marque: string;
  modele: string;
  version: string;
  annee: string;
  kilometrage: string;
  carburant: string;
  boite: string;
  cylindree: string;
  prix: string;
  aDebattre: boolean;
  surRendezVous: boolean;
  annonce: string;
  description: string;
  /** Un par ligne */
  equipements: string;
  details: Detail[];
  historique: Detail[];
  historiqueSource: string;
  photos: string[];
  /** null : pas encore réglé, le formulaire propose une position */
  cadrage: number | null;
  photoEntiere: boolean;
};
export type Erreurs = Partial<Record<keyof Saisie, string>>;

/** Lignes proposées d'office, avec un exemple. Une ligne vide n'est pas enregistrée. */
export const detailsProposes: Record<string, string> = {
  "Mise en circulation": "Ex. 03/2015",
  Puissance: "Ex. 110 ch, 5 CV fiscaux",
  Type: "Ex. Berline, 5 portes, 5 places",
  Couleur: "Ex. Noir",
  "Contrôle technique": "Ex. Valide",
};
export const historiquePropose: Record<string, string> = {
  Propriétaires: "Ex. 2",
  Origine: "Ex. Aucune importation détectée",
  Accidents: "Ex. Aucun sinistre connu",
  "Usage professionnel": "Ex. Aucun",
  Entretien: "Ex. Factures disponibles",
};
const lignesDe = (existantes: [string, string][], proposees: Record<string, string>): Detail[] => [
  ...existantes.map(([nom, valeur]) => ({ nom, valeur, libre: !(nom in proposees) })),
  ...Object.keys(proposees)
    .filter((nom) => !existantes.some(([n]) => n === nom))
    .map((nom) => ({ nom, valeur: "" })),
];

export const saisieDepuis = (l?: Ligne): Saisie => ({
  genre: l?.genre ?? "Voiture",
  marque: l?.marque ?? "",
  modele: l?.modele ?? "",
  version: l?.version ?? "",
  annee: l?.annee?.toString() ?? "",
  kilometrage: l?.kilometrage?.toString() ?? "",
  carburant: l?.carburant ?? "",
  boite: l?.boite ?? "",
  cylindree: l?.cylindree ?? "",
  prix: l?.prix?.toString() ?? "",
  aDebattre: l?.a_debattre ?? false,
  surRendezVous: l?.sur_rendez_vous ?? false,
  annonce: l?.annonce ?? "",
  description: l?.description ?? "",
  equipements: l?.equipements.join("\n") ?? "",
  details: lignesDe(l?.details ?? [], detailsProposes),
  historique: lignesDe(l?.historique ?? [], historiquePropose),
  historiqueSource: l?.historique_source ?? "",
  photos: l?.photos ?? [],
  cadrage: l?.cadrage ?? null,
  photoEntiere: l?.photo_entiere ?? false,
});

/** Lit « 6 490 », « 6.490 € » ou « 151500 km ». */
function nombre(texte: string): number | null {
  const n = texte.replace(/[\s€]|km/gi, "").replace(/\.(?=\d{3}(?!\d))/g, "");
  return /^\d{1,7}$/.test(n) ? Number(n) : null;
}
const texte = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");
const paires = (x: unknown): [string, string][] =>
  (Array.isArray(x) ? (x as Detail[]) : [])
    .map((d): [string, string] => [texte(d?.nom, 60), texte(d?.valeur, 200)])
    .filter(([nom, valeur]) => nom && valeur)
    .slice(0, 30);

export const photosMax = 20;
/** En octets, après compression. L'hébergeur refuse les envois de plus de 4,5 Mo. */
export const photoTailleMax = 2_000_000;

/** Contrôle et convertit le formulaire. Sert au navigateur (messages) et au serveur (enregistrement). */
export function convertir(s: Saisie): { erreurs: Erreurs; ligne: Omit<Ligne, "id" | "statut" | "a_la_une"> } {
  const erreurs: Erreurs = {};
  const genre = genres.find((g) => g === s.genre) ?? "Voiture";
  const marque = texte(s.marque, 40);
  const modele = texte(s.modele, 60);
  const annee = nombre(texte(s.annee, 20));
  const kilometrage = nombre(texte(s.kilometrage, 20));
  const prix = nombre(texte(s.prix, 20));
  const carburant = carburants.find((c) => c === s.carburant) ?? null;
  const boite = genre === "Voiture" ? (boites.find((b) => b === s.boite) ?? null) : null;
  // Un texte partagé depuis l'application Leboncoin peut entourer le lien : on ne garde que l'adresse
  const [, hote, chemin] = texte(s.annonce, 500).match(/((?:[a-z0-9-]+\.)*leboncoin\.fr)(\/\S+)/i) ?? [];
  const annonce = hote ? `https://${hote.toLowerCase()}${chemin}` : null;

  if (!marque) erreurs.marque = "Indiquez la marque.";
  if (!modele) erreurs.modele = "Indiquez le modèle.";
  if (annee === null || annee < 1900 || annee > new Date().getFullYear() + 1) erreurs.annee = "Indiquez l’année sur 4 chiffres (ex. 2015).";
  if (kilometrage === null) erreurs.kilometrage = "Indiquez le kilométrage en chiffres (ex. 85 000).";
  if (!carburant) erreurs.carburant = "Choisissez le carburant.";
  if (genre === "Voiture" && !boite) erreurs.boite = "Choisissez la boîte de vitesses.";
  if (prix === null) erreurs.prix = "Indiquez le prix en chiffres (ex. 6 490).";
  if (texte(s.annonce, 500) && !annonce) erreurs.annonce = "Collez le lien de l’annonce (https://www.leboncoin.fr/…).";

  return {
    erreurs,
    ligne: {
      genre,
      marque,
      modele,
      version: texte(s.version, 80) || null,
      annee,
      kilometrage,
      carburant,
      boite,
      cylindree: genre === "Voiture" ? null : texte(s.cylindree, 30) || null,
      prix,
      a_debattre: s.aDebattre === true,
      sur_rendez_vous: s.surRendezVous === true,
      annonce,
      description: texte(s.description, 4000) || null,
      equipements: texte(s.equipements, 6000)
        .split("\n")
        .map((e) => e.replace(/^\s*[-•*]\s*/, "").trim())
        .filter(Boolean)
        .slice(0, 80),
      details: paires(s.details),
      historique: paires(s.historique),
      historique_source: texte(s.historiqueSource, 120) || null,
      photos: (Array.isArray(s.photos) ? s.photos : []).filter((p) => typeof p === "string" && /^(\/photos\/)?[\w%.-]+$/.test(p)).slice(0, photosMax),
      cadrage: typeof s.cadrage === "number" ? Math.min(100, Math.max(0, Math.round(s.cadrage) || 0)) : 50,
      photo_entiere: s.photoEntiere === true,
    },
  };
}

/** « Peugeot », « 206+ », 2012 donne peugeot-206-plus-2012 : l'adresse de la fiche. */
export const identifiant = (...mots: (string | number | null)[]) =>
  mots
    .join(" ")
    .replace(/\+/g, " plus ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
