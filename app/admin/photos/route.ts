import { clientSession, CONNEXION_EXPIREE, estAdministrateur } from "@/lib/admin";
import { photoTailleMax } from "@/lib/fiche";

const refus = (status: number, message: string) => Response.json({ message }, { status });

/** Reçoit une photo déjà compressée par le navigateur et la range dans le stockage. */
export async function POST(request: Request) {
  const supabase = await clientSession();
  if (!(await estAdministrateur(supabase))) return refus(401, CONNEXION_EXPIREE);

  const image = new Uint8Array(await request.arrayBuffer());
  // Un fichier JPEG commence toujours par ces trois octets
  if (image[0] !== 0xff || image[1] !== 0xd8 || image[2] !== 0xff) return refus(400, "Ce fichier n’est pas une photo JPEG.");
  if (image.length > photoTailleMax) return refus(413, "Cette photo est trop lourde.");

  // Nom unique et jamais réutilisé : les navigateurs peuvent garder la photo un an
  const nom = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from("vehicules").upload(nom, image, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) {
    console.error("[admin] photo refusée", error.message);
    return refus(502, "Une photo n’est pas partie. Rien n’est perdu : réessayez dans un instant.");
  }
  return Response.json({ nom });
}
