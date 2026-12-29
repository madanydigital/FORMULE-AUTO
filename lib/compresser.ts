import { photoTailleMax } from "@/lib/fiche";

/** Plus grand côté, en pixels : net en plein écran, léger à envoyer. */
const COTE_MAX = 1600;

/** Réduit une photo de téléphone. La redessiner la remet droite et efface la position GPS et les autres données cachées. */
export async function compresser(fichier: File): Promise<Blob> {
  const adresse = URL.createObjectURL(fichier);
  try {
    const photo = await new Promise<HTMLImageElement>((ok, echec) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = echec;
      img.src = adresse;
    });
    const { naturalWidth: l, naturalHeight: h } = photo;
    const echelle = Math.min(1, COTE_MAX / Math.max(l, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(l * echelle);
    canvas.height = Math.round(h * echelle);
    const dessin = canvas.getContext("2d")!;
    dessin.imageSmoothingQuality = "high";
    // Sans ce fond, une image transparente deviendrait noire en JPEG
    dessin.fillStyle = "#fff";
    dessin.fillRect(0, 0, canvas.width, canvas.height);
    dessin.drawImage(photo, 0, 0, canvas.width, canvas.height);
    for (const qualite of [0.82, 0.65, 0.45]) {
      const image = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", qualite));
      if (image && image.size <= photoTailleMax) return image;
    }
    throw new Error("Photo trop lourde, même compressée");
  } finally {
    URL.revokeObjectURL(adresse);
  }
}
