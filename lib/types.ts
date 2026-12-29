export type Carburant = "Essence" | "Diesel" | "Hybride" | "Hybride rechargeable" | "Électrique" | "GPL";
export type Boite = "Manuelle" | "Automatique";

export type Vehicle = {
  /**
   * Adresse de la fiche (/acheter/[id]) et nom des photos (public/photos/[id]-1.jpg).
   * Minuscules, chiffres et tirets.
   */
  id: string;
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
  /** Deux-roues seulement : remplace la boîte dans le résumé et classe le véhicule en « Moto ou scooter » */
  cylindree?: string;
  /** Cadrage de la photo 1 (classe Tailwind), pour garder le véhicule entier */
  cadrage?: string;
  /** Adresse de l'annonce Leboncoin */
  annonce?: string;
  surRendezVous?: boolean;
  /** Lignes ajoutées au tableau de la fiche */
  details?: [string, string][];
  description?: string;
  equipements?: string[];
  historique?: { source?: string; lignes: [string, string][] };
  /** Version de test seulement */
  exemple?: boolean;
};
