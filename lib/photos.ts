import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { apercu, photosExemple } from "@/data/apercu";

/**
 * Toutes les photos sont dans public/photos. Il suffit d'y déposer un fichier
 * avec le bon nom (jpg, jpeg, png, webp ou avif) : le site le trouve seul.
 */
function fichiers(): string[] {
  const dossier = path.join(process.cwd(), "public", "photos");
  return existsSync(dossier) ? readdirSync(dossier).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)) : [];
}
const sansExtension = (f: string) => f.replace(/\.[^.]+$/, "").toLowerCase();
const adresse = (f: string) => `/photos/${encodeURIComponent(f)}`;

export type PhotoDuSite = "accueil" | "vendre" | "lieu";

export function photo(nom: PhotoDuSite): string | null {
  const f = fichiers().find((x) => sansExtension(x) === nom);
  return f ? adresse(f) : apercu ? (photosExemple[nom] ?? null) : null;
}

/** Photos d'un véhicule : <id>-1.jpg, <id>-2.jpg… dans l'ordre des numéros. */
export function photosVehicule(id: string): string[] {
  if (apercu && photosExemple[id]) return [photosExemple[id]];
  const numero = (f: string) => Number(sansExtension(f).match(/-(\d+)$/)?.[1] ?? NaN);
  return fichiers()
    .filter((f) => sansExtension(f).replace(/-\d+$/, "") === id && !Number.isNaN(numero(f)))
    .sort((a, b) => numero(a) - numero(b))
    .map(adresse);
}
