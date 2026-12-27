/** Demande envoyée depuis le site : champs et contrôles, communs au formulaire et au serveur. */
export const types = [
  { value: "acheter", label: "Acheter" },
  { value: "vendre", label: "Vendre" },
  { value: "autre", label: "Autre" },
] as const;
export type TypeDemande = (typeof types)[number]["value"];
export const estType = (v: unknown): v is TypeDemande => types.some((t) => t.value === v);

export const carburants = ["Essence", "Diesel", "Hybride", "Hybride rechargeable", "Électrique", "GPL"];
export const boites = ["Manuelle", "Automatique"];

export const champs = {
  recherche: "Véhicule recherché",
  budget: "Budget maximum",
  marque: "Marque",
  modele: "Modèle",
  annee: "Année",
  kilometrage: "Kilométrage",
  carburant: "Carburant",
  boite: "Boîte",
  etat: "État du véhicule",
  message: "Message",
  nom: "Nom",
  telephone: "Téléphone",
  email: "Mail",
} as const;
export type Champ = keyof typeof champs;
export type Valeurs = Partial<Record<Champ, string>>;
export type Erreurs = Partial<Record<Champ, string>>;

const contact: Champ[] = ["nom", "telephone", "email"];
/** Champs affichés pour chaque choix, dans l'ordre. */
export const champsPar: Record<TypeDemande, Champ[]> = {
  acheter: ["recherche", "budget", "message", ...contact],
  vendre: ["marque", "modele", "annee", "kilometrage", "carburant", "boite", "etat", ...contact],
  autre: ["message", ...contact],
};
const facultatifs: Record<TypeDemande, Champ[]> = {
  acheter: ["budget", "message", "email"],
  vendre: ["email"],
  autre: ["email"],
};
export const estFacultatif = (type: TypeDemande, champ: Champ) => facultatifs[type].includes(champ);

const manque: Record<Champ, string> = {
  recherche: "Indiquez le véhicule que vous cherchez.",
  budget: "",
  marque: "Indiquez la marque.",
  modele: "Indiquez le modèle.",
  annee: "Indiquez l’année.",
  kilometrage: "Indiquez le kilométrage.",
  carburant: "Choisissez le carburant.",
  boite: "Choisissez la boîte de vitesses.",
  etat: "Décrivez l’état du véhicule en quelques mots.",
  message: "Écrivez votre message.",
  nom: "Indiquez votre nom.",
  telephone: "Indiquez votre numéro pour que nous puissions vous rappeler.",
  email: "",
};

export function nettoyer(type: TypeDemande, brut: unknown): Valeurs {
  const r = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
  const v: Valeurs = {};
  for (const c of champsPar[type]) {
    const x = r[c];
    if (typeof x === "string" && x.trim()) v[c] = x.trim().slice(0, c === "message" || c === "etat" ? 3000 : 150);
  }
  return v;
}

export function controler(type: TypeDemande, brut: Valeurs): Erreurs {
  const v = nettoyer(type, brut);
  const e: Erreurs = {};
  for (const c of champsPar[type]) if (!v[c] && !estFacultatif(type, c)) e[c] = manque[c];

  if (v.telephone) {
    const n = v.telephone.replace(/\D/g, "").length;
    if (!/^\+?[\d\s.\-()]+$/.test(v.telephone) || n < 9 || n > 15) e.telephone = "Ce numéro ne semble pas valide (ex. 06 12 34 56 78).";
  }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = "Cette adresse mail ne semble pas valide.";
  if (v.annee && (!/^\d{4}$/.test(v.annee) || +v.annee < 1900 || +v.annee > new Date().getFullYear() + 1)) e.annee = "Indiquez une année sur 4 chiffres (ex. 2018).";
  if (v.kilometrage && !/^\d{1,7}$/.test(v.kilometrage.replace(/[\s.]|km$/gi, ""))) e.kilometrage = "Indiquez un nombre (ex. 85 000).";
  if (v.carburant && !carburants.includes(v.carburant)) e.carburant = manque.carburant;
  if (v.boite && !boites.includes(v.boite)) e.boite = manque.boite;
  return e;
}
