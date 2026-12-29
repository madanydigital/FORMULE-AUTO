"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Camera, Star, Trash2 } from "lucide-react";
import { Case } from "@/components/admin/Case";
import { Photo } from "@/components/marque/Photo";
import { buttonClasses } from "@/components/ui/Button";
import { compresser } from "@/lib/compresser";
import { photosMax, type Saisie } from "@/lib/fiche";

export type PhotoSaisie = {
  /** Adresse d'affichage, différente pour chaque photo */
  src: string;
  /** Nom enregistré ; absent tant que la photo n'est pas envoyée */
  nom?: string;
  /** Photo compressée, à envoyer */
  image?: Blob;
};
export type Avancement = { faites: number; total: number };
type Cadrage = Pick<Saisie, "cadrage" | "photoEntiere">;
type Props = Cadrage & {
  photos: PhotoSaisie[];
  setPhotos: React.Dispatch<React.SetStateAction<PhotoSaisie[]>>;
  cadrer: (c: Partial<Cadrage>) => void;
  /** Compression en cours */
  preparation: Avancement | null;
  setPreparation: (a: Avancement | null) => void;
};

/** Ajout, retrait et choix de la photo principale : la première de la liste. Rien ne part avant l'enregistrement. */
export function Photos({ photos, setPhotos, cadrage, photoEntiere, cadrer, preparation, setPreparation }: Props) {
  const [probleme, setProbleme] = useState<string | null>(null);
  const [ratio, setRatio] = useState<number | null>(null);
  const champ = useRef<HTMLInputElement>(null);
  const principale = photos.at(0);
  const recadree = ratio !== null && Math.abs(ratio / (4 / 3) - 1) > 0.02;

  async function ajouter(e: React.ChangeEvent<HTMLInputElement>) {
    const choisis = [...(e.target.files ?? [])];
    // Permet de reprendre le même fichier plus tard
    e.target.value = "";
    if (!choisis.length) return;
    const fichiers = choisis.slice(0, photosMax - photos.length);
    const illisibles: string[] = [];
    setProbleme(null);
    // Une à la fois : un téléphone n'a pas la mémoire pour ouvrir vingt grandes photos ensemble
    for (const [i, f] of fichiers.entries()) {
      setPreparation({ faites: i, total: fichiers.length });
      try {
        const image = await compresser(f);
        setPhotos((p) => [...p, { src: URL.createObjectURL(image), image }]);
      } catch {
        illisibles.push(f.name);
      }
    }
    setPreparation(null);
    setProbleme(
      [
        illisibles.length > 0 && `Photo impossible à lire : ${illisibles.join(", ")}. Essayez avec une autre.`,
        choisis.length > fichiers.length && `${photosMax} photos au maximum : les dernières n’ont pas été ajoutées.`,
      ]
        .filter(Boolean)
        .join(" ") || null,
    );
  }

  /** Nouvelle photo principale : le cadrage de l'ancienne ne vaut plus rien. */
  function remplacer(liste: PhotoSaisie[]) {
    if (liste.at(0)?.src !== principale?.src) {
      setRatio(null);
      cadrer({ cadrage: null, photoEntiere: false });
    }
    setPhotos(liste);
  }

  return (
    <>
      <p className="text-gris">Ajoutez-en plusieurs à la fois. Pensez à cacher la plaque d’immatriculation.</p>
      <input ref={champ} type="file" accept="image/*" multiple onChange={ajouter} tabIndex={-1} aria-hidden className="hidden" />
      <button
        type="button"
        id="champ-photos"
        disabled={preparation !== null || photos.length >= photosMax}
        onClick={() => champ.current?.click()}
        className={buttonClasses("noir", `mt-5 max-sm:w-full ${preparation ? "btn-envoi" : ""}`)}
      >
        <Camera aria-hidden className="size-5" />
        {preparation ? `Préparation ${preparation.faites + 1} sur ${preparation.total}` : "Ajouter des photos"}
      </button>
      {probleme && (
        <p role="alert" className="mt-4 border-l-4 border-rouge bg-fond p-4 font-semibold">
          {probleme}
        </p>
      )}

      {principale && (
        <div className="mt-7">
          <p className="font-semibold">Photo principale, comme sur le site</p>
          <div className="relative mt-2 aspect-[4/3] overflow-hidden bg-carbone">
            <Image
              key={principale.src}
              src={principale.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              loading="eager"
              onLoad={(e) => {
                const r = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight;
                setRatio(r);
                // En portrait, la voiture est le plus souvent un peu sous le milieu
                if (cadrage === null) cadrer({ cadrage: r < 1 ? 60 : 50 });
              }}
              style={{ objectPosition: `${cadrage ?? 50}% ${cadrage ?? 50}%` }}
              className={photoEntiere ? "object-contain" : "object-cover"}
            />
          </div>
          {recadree && (
            <>
              {!photoEntiere && (
                <label className="mt-4 block">
                  <span className="font-semibold">Glissez pour bien voir le véhicule</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={cadrage ?? 50}
                    onChange={(e) => cadrer({ cadrage: Number(e.target.value) })}
                    className="glissiere mt-1"
                  />
                </label>
              )}
              <Case cochee={photoEntiere} changer={(entiere) => cadrer({ photoEntiere: entiere })}>
                Montrer la photo entière, avec des bandes sur les côtés
              </Case>
            </>
          )}
        </div>
      )}

      {photos.length > 1 && <p className="mt-7 font-semibold">Touchez une étoile pour changer de photo principale</p>}
      {principale && (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {photos.map((p, i) => (
            <li key={p.src} className="relative border border-ligne">
              <div className="relative aspect-square overflow-hidden bg-carbone">
                <Photo src={p.src} alt={`Photo ${i + 1}`} sizes="200px" />
              </div>
              <button type="button" onClick={() => remplacer(photos.filter((x) => x !== p))} className="absolute top-0 right-0 grid size-12 place-items-center bg-noir/75 text-white transition-colors hover:bg-rouge">
                <Trash2 aria-hidden className="size-5" />
                <span className="sr-only">Retirer la photo {i + 1}</span>
              </button>
              <button
                type="button"
                aria-pressed={i === 0}
                onClick={() => remplacer([p, ...photos.filter((x) => x !== p)])}
                className="flex h-12 w-full items-center justify-center gap-2 font-semibold transition-colors hover:bg-fond"
              >
                <Star aria-hidden className={`size-5 shrink-0 ${i === 0 ? "fill-rouge text-rouge" : ""}`} />
                Principale
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
