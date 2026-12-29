/** Demande envoyée depuis le site : champs et contrôles, communs au formulaire et au serveur. */
export const types = [
  { value: "acheter", label: "Acheter" },
  { value: "vendre", label: "Vendre" },
  { value: "autre", label: "Autre" },
] as const;
export type TypeDemande = (typeof types)[number]["value"];
/** « dossier » : le formulaire en trois étapes de la page Vendre. */
export type Formule = TypeDemande | "dossier";
export const libelles: Record<Formule, string> = { acheter: "Acheter", vendre: "Vendre", autre: "Autre", dossier: "Vendre, dossier complet" };
export const estType = (v: unknown): v is TypeDemande => types.some((t) => t.value === v);


export const champs = {
  recherche: "Véhicule recherché",
  budget: "Budget maximum",
  genre: "Type de véhicule",
  marque: "Marque",
  modele: "Modèle",
  annee: "Année",
  kilometrage: "Kilométrage",
  carburant: "Carburant",
  boite: "Boîte",
  cylindree: "Cylindrée",
  etat: "État du véhicule",
  roulant: "Le véhicule roule-t-il ?",
  defauts: "Défauts connus",
  entretien: "Entretien",
  controle: "Contrôle technique",
  credit: "Crédit ou leasing en cours",
  message: "Message",
  nom: "Nom",
  telephone: "Téléphone",
  email: "Mail",
} as const;
export type Champ = keyof typeof champs;
/** Champs à choix : seules ces réponses sont acceptées, aussi par le serveur. */
export const options: Partial<Record<Champ, string[]>> = {
  genre: ["Voiture", "Moto", "Scooter"],
  carburant: ["Essence", "Diesel", "Hybride", "Hybride rechargeable", "Électrique", "GPL"],
  boite: ["Manuelle", "Automatique"],
  roulant: ["Oui", "Non"],
  entretien: ["Carnet et factures", "Une partie des factures", "Aucun document", "Je ne sais pas"],
  controle: ["Moins de 6 mois", "Plus de 6 mois", "Aucun", "Je ne sais pas"],
  credit: ["Non", "Crédit", "Leasing"],
};
export type Valeurs = Partial<Record<Champ, string>>;
export type Erreurs = Partial<Record<Champ, string>>;

/** Champs à plusieurs lignes. */
export const longs: Champ[] = ["message", "etat", "defauts"];

const contact: Champ[] = ["nom", "telephone", "email"];
/** Les trois étapes de la page Vendre. */
export const etapesDossier: { titre: string; champs: Champ[] }[] = [
  { titre: "Le véhicule", champs: ["genre", "marque", "modele", "annee", "kilometrage", "carburant", "boite", "cylindree"] },
  { titre: "Son état", champs: ["roulant", "credit", "entretien", "controle", "defauts"] },
  { titre: "Vos coordonnées", champs: contact },
];
/** Champs possibles pour chaque choix, dans l'ordre. */
export const champsPar: Record<Formule, Champ[]> = {
  dossier: etapesDossier.flatMap((e) => e.champs),
  acheter: ["recherche", "budget", "message", ...contact],
  vendre: ["genre", "marque", "modele", "annee", "kilometrage", "carburant", "boite", "cylindree", "etat", ...contact],
  autre: ["message", ...contact],
};
/** Moto ou scooter : la cylindrée remplace la boîte de vitesses. */
export const estAffiche = (champ: Champ, { genre }: Valeurs) => {
  const deuxRoues = genre === "Moto" || genre === "Scooter";
  return champ === "boite" ? !deuxRoues : champ === "cylindree" ? deuxRoues : true;
};
const facultatifs: Record<Formule, Champ[]> = {
  dossier: ["entretien", "controle", "defauts", "email"],
  acheter: ["budget", "message", "email"],
  vendre: ["email"],
  autre: ["email"],
};
export const estFacultatif = (type: Formule, champ: Champ) => facultatifs[type].includes(champ);

const manque: Record<Champ, string> = {
  recherche: "Indiquez le véhicule que vous cherchez.",
  budget: "",
  genre: "Choisissez voiture, moto ou scooter.",
  marque: "Indiquez la marque.",
  modele: "Indiquez le modèle.",
  annee: "Indiquez l’année.",
  kilometrage: "Indiquez le kilométrage.",
  carburant: "Choisissez le carburant.",
  boite: "Choisissez la boîte de vitesses.",
  cylindree: "Indiquez la cylindrée.",
  etat: "Décrivez l’état du véhicule en quelques mots.",
  roulant: "Dites-nous si le véhicule roule.",
  credit: "Dites-nous s’il reste un crédit ou un leasing.",
  entretien: "",
  controle: "",
  defauts: "",
  message: "Écrivez votre message.",
  nom: "Indiquez votre nom.",
  telephone: "Indiquez votre numéro pour que nous puissions vous rappeler.",
  email: "",
};

export function nettoyer(type: Formule, brut: unknown): Valeurs {
  const r = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
  const v: Valeurs = {};
  for (const c of champsPar[type]) {
    const x = r[c];
    if (typeof x === "string" && x.trim()) v[c] = x.trim().slice(0, longs.includes(c) ? 3000 : 150);
  }
  for (const c of champsPar[type]) if (!estAffiche(c, v)) delete v[c];
  return v;
}

export function controler(type: Formule, brut: Valeurs): Erreurs {
  const v = nettoyer(type, brut);
  const e: Erreurs = {};
  for (const c of champsPar[type]) if (!v[c] && !estFacultatif(type, c) && estAffiche(c, v)) e[c] = manque[c];

  if (v.telephone) {
    const n = v.telephone.replace(/\D/g, "").length;
    if (!/^\+?[\d\s.\-()]+$/.test(v.telephone) || n < 9 || n > 15) e.telephone = "Ce numéro ne semble pas valide (ex. 06 12 34 56 78).";
  }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = "Cette adresse mail ne semble pas valide.";
  if (v.annee && (!/^\d{4}$/.test(v.annee) || +v.annee < 1900 || +v.annee > new Date().getFullYear() + 1)) e.annee = "Indiquez une année sur 4 chiffres (ex. 2018).";
  if (v.kilometrage && !/^\d{1,7}$/.test(v.kilometrage.replace(/[\s.]|km$/gi, ""))) e.kilometrage = "Indiquez un nombre (ex. 85 000).";
  for (const c of champsPar[type]) if (v[c] && options[c] && !options[c].includes(v[c])) e[c] = manque[c] || "Choisissez une réponse de la liste.";
  return e;
}

/** Photos facultatives : réduites dans le navigateur, puis jointes au mail. L'hébergeur limite une demande à 4,5 Mo. */
export const photosMax = 4;
export const photoTailleMax = 1_000_000;
export function photosValides(brut: unknown): string[] | null {
  if (brut === undefined) return [];
  if (!Array.isArray(brut) || brut.length > photosMax) return null;
  // Contenu en base64 d'un fichier JPEG
  return brut.every((p) => typeof p === "string" && p.length <= photoTailleMax && /^\/9j\/[A-Za-z0-9+/]+=*$/.test(p)) ? brut : null;
}
