/** Projet Supabase. La clé publique ne donne accès qu'à ce que les règles de supabase/installation.sql autorisent. */
export const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
export const supabaseCle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Photo du site (/photos/...) ou fichier déposé depuis l'espace administrateur. */
export const adressePhoto = (p: string) => (p.startsWith("/") ? p : `${supabaseUrl}/storage/v1/object/public/vehicules/${p}`);

/** Connexion administrateur : envoyée seulement à /admin, illisible par les scripts de la page. */
export const optionsCookies = {
  path: "/admin",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;
