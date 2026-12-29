import { vehicles } from "@/data/vehicles";
import type { Ligne } from "@/lib/fiche";
import { formatKm } from "@/lib/format";
import { photosVehicule } from "@/lib/photos";
import { adressePhoto, supabaseCle, supabaseUrl } from "@/lib/supabase";
import type { Vehicle } from "@/lib/types";

/** Étiquette des pages qui affichent des véhicules : l'espace administrateur les fait refaire après chaque changement. */
export const TAG_STOCK = "vehicules";

const versVehicule = (l: Ligne): Vehicle => ({
  id: l.id,
  genre: l.genre,
  marque: l.marque,
  modele: l.modele,
  version: l.version ?? undefined,
  annee: l.annee,
  kilometrage: l.kilometrage,
  carburant: l.carburant,
  boite: l.boite,
  prix: l.prix,
  aDebattre: l.a_debattre,
  cylindree: l.cylindree ?? undefined,
  photos: l.photos.map(adressePhoto),
  cadrage: l.cadrage,
  photoEntiere: l.photo_entiere,
  annonce: l.annonce ?? undefined,
  surRendezVous: l.sur_rendez_vous,
  details: l.details,
  description: l.description ?? undefined,
  equipements: l.equipements.length ? l.equipements : undefined,
  historique: l.historique.length ? { source: l.historique_source ?? undefined, lignes: l.historique } : undefined,
});

/** Véhicules en ligne : celui à la une, puis les plus récents. Un changement fait directement dans Supabase apparaît en 5 minutes. */
export async function lireStock(): Promise<Vehicle[]> {
  const depart = () => vehicles.map((v) => ({ ...v, photos: photosVehicule(v.id) }));
  if (!supabaseUrl) return depart();
  const r = await fetch(`${supabaseUrl}/rest/v1/vehicules?select=*&statut=eq.en_ligne&order=a_la_une.desc,cree_le.desc`, {
    headers: { apikey: supabaseCle },
    next: { tags: [TAG_STOCK], revalidate: 300 },
  });
  if (r.ok) return ((await r.json()) as Ligne[]).map(versVehicule);
  // La table n'existe pas encore : installation.sql n'a pas été lancé
  if (r.status === 404) return depart();
  // Next garde alors la dernière version correcte de la page
  throw new Error(`Supabase a répondu ${r.status} à la lecture des véhicules`);
}

export const caracteristiques = (v: Vehicle): [string, string | null][] => [
  ["Année", v.annee === null ? null : String(v.annee)],
  ["Kilométrage", v.kilometrage === null ? null : formatKm(v.kilometrage)],
  ["Carburant", v.carburant],
  ...(v.genre === "Voiture" ? [["Boîte", v.boite] as [string, string | null]] : v.cylindree ? [["Cylindrée", v.cylindree] as [string, string]] : []),
];
