"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clientSession, CONNEXION_EXPIREE, estAdministrateur, exigerAdministrateur } from "@/lib/admin";
import { convertir, type Erreurs, identifiant, type Ligne, type Saisie } from "@/lib/fiche";
import { TAG_STOCK } from "@/lib/stock";
import { supabaseUrl } from "@/lib/supabase";

const RESEAU = "Le changement n’a pas été enregistré. Vérifiez votre connexion internet, puis réessayez.";

/* --- Connexion ------------------------------------------------------------ */
export type EtatConnexion = { erreur?: string; email?: string };

const messagesConnexion: Record<string, string> = {
  invalid_credentials: "Adresse mail ou mot de passe incorrect.",
  email_not_confirmed: "Ce compte n’est pas encore confirmé dans Supabase.",
  over_request_rate_limit: "Trop d’essais. Patientez quelques minutes, puis réessayez.",
};

export async function connecter(_: EtatConnexion, formulaire: FormData): Promise<EtatConnexion> {
  const email = String(formulaire.get("email") ?? "").trim();
  const password = String(formulaire.get("motdepasse") ?? "");
  if (!email || !password) return { email, erreur: "Indiquez votre adresse mail et votre mot de passe." };
  if (!supabaseUrl) return { email, erreur: "Les variables Supabase manquent dans Vercel." };

  const supabase = await clientSession();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { email, erreur: messagesConnexion[error.code ?? ""] ?? "La connexion n’a pas abouti. Réessayez dans un instant." };

  let erreur: string | undefined;
  try {
    if (!(await estAdministrateur(supabase))) erreur = "Ce compte n’a pas accès à l’espace administrateur.";
  } catch (e) {
    console.error("[admin]", e);
    erreur = "La base des véhicules n’est pas encore prête. Lancez le fichier installation.sql dans Supabase.";
  }
  if (erreur) {
    await supabase.auth.signOut({ scope: "local" });
    return { email, erreur };
  }
  redirect("/admin");
}

export async function deconnecter() {
  const supabase = await clientSession();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/connexion");
}

/* --- Véhicules ------------------------------------------------------------ */
/** Efface du stockage les photos qui ne servent plus. Les photos fournies avec le site (/photos/...) restent. */
async function effacerPhotos(supabase: SupabaseClient, photos: string[]) {
  const fichiers = photos.filter((p) => !p.startsWith("/"));
  if (!fichiers.length) return;
  const { error } = await supabase.storage.from("vehicules").remove(fichiers);
  if (error) console.error("[admin] photos non effacées", error.message);
}

export type Enregistrement = { id: string } | { erreurs: Erreurs } | { echec: string };

/** Ajoute un véhicule (id null) ou modifie celui qui existe. */
export async function enregistrer(id: string | null, saisie: Saisie): Promise<Enregistrement> {
  const supabase = await clientSession();
  if (!(await estAdministrateur(supabase))) return { echec: CONNEXION_EXPIREE };
  const { erreurs, ligne } = convertir(saisie);
  if (Object.keys(erreurs).length) return { erreurs };

  if (id) {
    const { data: avant } = await supabase.from("vehicules").select("photos").eq("id", id).maybeSingle<Pick<Ligne, "photos">>();
    if (!avant) return { echec: "Ce véhicule n’existe plus. Il a peut-être été supprimé depuis un autre appareil." };
    const { error } = await supabase.from("vehicules").update(ligne).eq("id", id);
    if (error) return echec(error);
    await effacerPhotos(supabase, avant.photos.filter((p) => !ligne.photos.includes(p)));
    updateTag(TAG_STOCK);
    return { id };
  }

  const base = identifiant(ligne.marque, ligne.modele, ligne.annee);
  // Deux véhicules identiques : peugeot-208-2015, puis peugeot-208-2015-2, etc.
  for (let n = 1; n <= 50; n++) {
    const nouvel = n === 1 ? base : `${base}-${n}`;
    const { error } = await supabase.from("vehicules").insert({ ...ligne, id: nouvel });
    if (error?.code === "23505") continue;
    if (error) return echec(error);
    updateTag(TAG_STOCK);
    return { id: nouvel };
  }
  return { echec: RESEAU };
}

function echec(error: { message: string }): { echec: string } {
  console.error("[admin]", error.message);
  return { echec: RESEAU };
}

/** Rend un message en cas d'échec, rien si tout va bien. */
async function changer(id: string, valeurs: Partial<Ligne>): Promise<string | null> {
  const supabase = await exigerAdministrateur();
  const { data, error } = await supabase.from("vehicules").update(valeurs).eq("id", id).select("id");
  if (error || !data.length) return error ? echec(error).echec : "Ce véhicule n’existe plus.";
  updateTag(TAG_STOCK);
  return null;
}
export const marquerVendu = async (id: string) => changer(id, { statut: "vendu", a_la_une: false });
export const remettreEnLigne = async (id: string) => changer(id, { statut: "en_ligne" });
export const mettreALaUne = async (id: string) => changer(id, { a_la_une: true });

export async function supprimer(id: string): Promise<string | null> {
  const supabase = await exigerAdministrateur();
  const { data, error } = await supabase.from("vehicules").delete().eq("id", id).select("photos").returns<Pick<Ligne, "photos">[]>();
  if (error) return echec(error).echec;
  if (data.length) await effacerPhotos(supabase, data[0].photos);
  updateTag(TAG_STOCK);
  return null;
}
