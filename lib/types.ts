export const genres = ["Voiture", "Moto", "Scooter"] as const;
export const carburants = ["Essence", "Diesel", "Hybride", "Hybride rechargeable", "Électrique", "GPL"] as const;
export const boites = ["Manuelle", "Automatique"] as const;
export type Genre = (typeof genres)[number];
export type Carburant = (typeof carburants)[number];
export type Boite = (typeof boites)[number];

export type Vehicle = {
  /** Adresse de la fiche (/acheter/[id]) : minuscules, chiffres et tirets. */
  id: string;
  genre: Genre;
  marque: string;
  modele: string;
  version?: string;
  /** null = affiché « À compléter » */
  annee: number | null;
  /** En km */
  kilometrage: number | null;
  carburant: Carburant | null;
  boite: Boite | null;
  /** En euros */
  prix: number | null;
  aDebattre?: boolean;
  /** Moto et scooter : remplace la boîte dans le résumé */
  cylindree?: string;
  /** Adresses des photos, la principale en premier */
  photos: string[];
  /** Partie visible de la photo principale quand elle est recadrée : 0 = haut ou gauche, 100 = bas ou droite */
  cadrage?: number;
  /** Photo principale montrée en entier, sans recadrage */
  photoEntiere?: boolean;
  /** Adresse de l'annonce Leboncoin */
  annonce?: string;
  surRendezVous?: boolean;
  /** Lignes ajoutées au tableau de la fiche */
  details?: [string, string][];
  description?: string;
  equipements?: string[];
  historique?: { source?: string; lignes: [string, string][] };
};
