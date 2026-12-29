import Link from "next/link";
import type { Vehicle } from "@/lib/types";
import { Photo } from "@/components/marque/Photo";
import { buttonClasses } from "@/components/ui/Button";
import { Prix } from "@/components/vehicles/Prix";
import { photosVehicule } from "@/lib/photos";
import { caracteristiques } from "@/lib/stock";

/** Véhicule mis en avant sur l'accueil : grande photo, deux vues de détail (photos 2 et 3), prix et fiche. */
export function ALaUne({ vehicle: v }: { vehicle: Vehicle }) {
  const nom = `${v.marque} ${v.modele}`;
  const [premiere = null, ...autres] = photosVehicule(v.id);
  const details = autres.slice(0, 2);
  return (
    <article data-vu className="carte monte sur-noir relative grid bg-noir text-white lg:grid-cols-12">
      <div className={`grid gap-1 lg:col-span-8 ${details.length === 2 ? "grid-cols-2 sm:grid-cols-3" : ""}`}>
        <div className={`relative aspect-[4/3] overflow-hidden ${details.length === 2 ? "col-span-2 sm:row-span-2 lg:aspect-auto lg:min-h-[25.5rem]" : ""}`}>
          <Photo src={premiere} alt={nom} sizes="(min-width: 1024px) 550px, (min-width: 640px) 67vw, 100vw" position={v.cadrage} />
          <span aria-hidden className="reflet" />
        </div>
        {details.length === 2 &&
          details.map((src, i) => (
            <div key={src} className="relative overflow-hidden max-sm:aspect-[4/3]">
              <Photo src={src} alt={`${nom}, photo ${i + 2}`} sizes="(min-width: 1024px) 275px, (min-width: 640px) 33vw, 50vw" />
            </div>
          ))}
      </div>
      <div className="flex flex-col items-start p-5 pt-0 sm:p-8 sm:pt-0 lg:col-span-4 lg:justify-center lg:py-8">
        <Prix vehicle={v} className="-mt-6 -ml-6 sm:-ml-9 lg:mt-0 lg:-ml-16" />
        <h3 className="titre mt-5 text-3xl sm:text-4xl lg:text-[2rem] xl:text-4xl">
          <Link href={`/acheter/${v.id}`} className="after:absolute after:inset-0">
            {nom}
          </Link>
        </h3>
        {v.version && <p className="mt-2 text-lg text-white/75">{v.version}</p>}
        <dl className="mt-5 grid w-full grid-cols-2 gap-x-5">
          {caracteristiques(v).map(([label, value]) => (
            <div key={label} className="border-t border-white/18 py-2.5">
              <dt className="text-sm text-white/70">{label}</dt>
              <dd className="leading-snug font-bold tabular-nums">{value ?? "À compléter"}</dd>
            </div>
          ))}
        </dl>
        {/* Le lien du titre couvre toute la carte ; ce bouton passe au-dessus et mène au même endroit */}
        <Link href={`/acheter/${v.id}`} aria-label={`Voir la fiche : ${nom}`} className={buttonClasses("blanc", "z-10 mt-4")}>
          Voir la fiche
        </Link>
      </div>
    </article>
  );
}
