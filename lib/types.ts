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
  /** Version de test seulement */
  exemple?: boolean;
};
