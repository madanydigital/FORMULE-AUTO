import type { Erreurs, Formule, Valeurs } from "@/lib/demande";

const SECOURS = "Votre message n’est pas parti. Appelez-nous, ce sera plus rapide.";

/** Envoi depuis le navigateur. Une réponse vide veut dire que le message est bien parti. */
export async function poster(type: Formule, valeurs: Valeurs, reste: { site?: string; photos?: string[] }): Promise<{ echec: string; erreurs: Erreurs } | null> {
  try {
    const r = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...valeurs, ...reste, type }),
    });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; message?: string; erreurs?: Erreurs };
    if (r.ok && j.ok) return null;
    return { echec: j.message ?? SECOURS, erreurs: j.erreurs ?? {} };
  } catch {
    return { echec: SECOURS, erreurs: {} };
  }
}
