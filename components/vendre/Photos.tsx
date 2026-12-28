"use client";

import { Camera, X } from "lucide-react";
import { useState } from "react";
import { photosMax, photoTailleMax } from "@/lib/demande";

/** Réduit une photo dans le navigateur : 1 280 px au plus, en JPEG. Rend une adresse « data: ». */
async function reduire(fichier: File): Promise<string> {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, 1280 / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  toile.getContext("2d")!.drawImage(image, 0, 0, toile.width, toile.height);
  image.close();
  for (const qualite of [0.78, 0.6, 0.4]) {
    const adresse = toile.toDataURL("image/jpeg", qualite);
    if (adresse.length < photoTailleMax) return adresse;
  }
  throw new Error("Photo trop lourde");
}

export function Photos({ photos, changer }: { photos: string[]; changer: (photos: string[]) => void }) {
  const [erreur, setErreur] = useState<string | null>(null);

  async function ajouter(e: React.ChangeEvent<HTMLInputElement>) {
    const champ = e.target;
    const choisies = [...(champ.files ?? [])];
    const libres = photosMax - photos.length;
    const lues = await Promise.allSettled(choisies.slice(0, libres).map(reduire));
    champ.value = "";
    const ok = lues.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    changer([...photos, ...ok]);
    setErreur(
      ok.length < lues.length
        ? "Une photo n’a pas pu être lue. Essayez avec un fichier JPG ou PNG."
        : choisies.length > libres
          ? `Vous pouvez joindre ${photosMax} photos au plus.`
          : null,
    );
  }

  return (
    <div className="sm:col-span-2">
      <p id="photos-nom" className="mb-1.5 font-semibold">
        Photos <span className="font-normal text-gris">(facultatif, {photosMax} au plus)</span>
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {photos.map((p, i) => (
          <div key={p.slice(-80)} className="relative aspect-[4/3] bg-ligne">
            {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local, pas encore envoyé */}
            <img src={p} alt={`Photo ${i + 1}`} className="size-full object-cover" />
            <button
              type="button"
              aria-label={`Retirer la photo ${i + 1}`}
              onClick={() => changer(photos.filter((_, j) => j !== i))}
              className="absolute top-0 right-0 grid size-11 place-items-center bg-noir text-white transition-colors hover:bg-rouge"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
        ))}
        {photos.length < photosMax && (
          <label className={`cursor-pointer ${photos.length === 0 ? "col-span-full" : "aspect-[4/3]"}`}>
            <input type="file" accept="image/*" multiple aria-describedby="photos-nom" onChange={ajouter} className="sr-only" />
            <span className="reponse h-full gap-2.5 border-dashed">
              <Camera aria-hidden className="size-5 shrink-0" />
              {photos.length === 0 ? "Ajouter des photos" : "Ajouter"}
            </span>
          </label>
        )}
      </div>
      <p role="status" className="text-[0.95rem] font-semibold text-rouge">
        {erreur}
      </p>
    </div>
  );
}
