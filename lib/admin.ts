import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Ligne } from "@/lib/fiche";
import { optionsCookies, supabaseCle, supabaseUrl } from "@/lib/supabase";

/** Accès à Supabase avec la connexion du visiteur : les règles de la base décident de ce qu'il peut faire. */
export async function clientSession() {
  const boite = await cookies();
  return createServerClient(supabaseUrl, supabaseCle, {
    cookieOptions: optionsCookies,
    cookies: {
      getAll: () => boite.getAll(),
      setAll(liste) {
        try {
          liste.forEach(({ name, value, options }) => boite.set(name, value, options));
        } catch {
          // Pendant l'affichage d'une page, les cookies ne s'écrivent pas : proxy.ts s'en charge
        }
      },
    },
  });
}

/** Vrai seulement si le compte connecté figure dans la table « administrateurs ». */
export async function estAdministrateur(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.rpc("est_administrateur");
  if (error?.code === "PGRST202") throw new Error("Base non installée : lancer supabase/installation.sql dans Supabase.");
  // 42501 : visiteur non connecté, sans droit d'appeler la fonction
  if (error && error.code !== "42501") throw new Error(`Supabase : ${error.message}`);
  return data === true;
}

/** Réponse à une saisie en cours : renvoyer à la page de connexion la ferait perdre. */
export const CONNEXION_EXPIREE = "Votre connexion a expiré. Reconnectez-vous dans un autre onglet, puis réessayez ici : rien n’est perdu.";

/** À appeler au début de chaque page et de chaque action de l'espace administrateur. */
export async function exigerAdministrateur() {
  const supabase = await clientSession();
  if (!(await estAdministrateur(supabase))) redirect("/admin/connexion");
  return supabase;
}

export async function lireVehicules(): Promise<Ligne[]> {
  const supabase = await exigerAdministrateur();
  const { data, error } = await supabase.from("vehicules").select("*").order("a_la_une", { ascending: false }).order("cree_le", { ascending: false });
  if (error) throw new Error(`Supabase : ${error.message}`);
  return data;
}

export async function lireVehicule(id: string): Promise<Ligne | null> {
  const supabase = await exigerAdministrateur();
  const { data, error } = await supabase.from("vehicules").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Supabase : ${error.message}`);
  return data;
}
