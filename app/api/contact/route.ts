import { champs, champsPar, controler, estType, libelles, nettoyer, photosValides } from "@/lib/demande";
import { formulaireActif } from "@/lib/envoi";

const NON_PARTI = "Votre message n’est pas parti. Appelez-nous, ce sera plus rapide.";
const refus = (status: number, message = NON_PARTI, erreurs = {}) => Response.json({ ok: false, message, erreurs }, { status });

export async function POST(request: Request) {
  // Jamais de fausse confirmation : sans configuration, la demande est refusée clairement.
  if (!formulaireActif()) return refus(503);

  const brut = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!brut || !(estType(brut.type) || brut.type === "dossier")) return refus(400);
  // Piège à robots
  if (brut.site) return refus(400);

  const type = brut.type;
  const photos = type === "dossier" ? photosValides(brut.photos) : [];
  if (!photos) return refus(422, "Les photos n’ont pas pu être lues. Retirez-les, puis réessayez.");
  const valeurs = nettoyer(type, brut);
  const erreurs = controler(type, valeurs);
  if (Object.keys(erreurs).length) return refus(422, "Certains champs sont à corriger.", erreurs);

  const libelle = libelles[type];
  const lignes = champsPar[type].filter((c) => valeurs[c]).map((c) => `${champs[c]} : ${valeurs[c]}`);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Site Formule Auto <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL],
        subject: `[Site] ${libelle} : ${valeurs.nom}`.replace(/[\r\n]+/g, " "),
        text: `Demande reçue depuis le site\n\nType : ${libelle}\n${lignes.join("\n")}`,
        ...(photos.length ? { attachments: photos.map((content, i) => ({ filename: `photo-${i + 1}.jpg`, content })) } : {}),
        ...(valeurs.email ? { reply_to: valeurs.email } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (r.ok) return Response.json({ ok: true });
    console.error(`[contact] Resend a répondu ${r.status}`);
  } catch (e) {
    console.error("[contact] Resend injoignable", e);
  }
  return refus(502);
}
