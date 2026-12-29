import { formatKm } from "@/lib/format";
import { apercu, vehiculesExemple } from "@/data/apercu";
import { vehicles } from "@/data/vehicles";
import type { Vehicle } from "@/lib/types";

/** Véhicules affichés sur le site. Les exemples ne servent qu'en version de test, tant que le stock est vide. */
export const stock: Vehicle[] = apercu && vehicles.length === 0 ? vehiculesExemple : vehicles;

export const caracteristiques = (v: Vehicle): [string, string | null][] => [
  ["Année", v.annee === null ? null : String(v.annee)],
  ["Kilométrage", v.kilometrage === null ? null : formatKm(v.kilometrage)],
  ["Carburant", v.carburant],
  v.cylindree ? ["Cylindrée", v.cylindree] : ["Boîte", v.boite],
];
