import Link from "next/link";
import type { Vehicle } from "@/lib/types";
import { Photo } from "@/components/marque/Photo";
import { Prix } from "@/components/vehicles/Prix";
import { photosVehicule } from "@/lib/photos";
import { caracteristiques } from "@/lib/stock";

/** Carte véhicule : photo révélée par la coupe, prix sur une étiquette inclinée. */
export function VehicleCard({ vehicle: v }: { vehicle: Vehicle }) {
  return (
    <article className="carte relative flex h-full flex-col bg-white">
      <div data-vu className="decoupe relative">
        <div className="relative aspect-[4/3] overflow-hidden bg-carbone">
          <Photo
            src={photosVehicule(v.id)[0] ?? null}
            alt={`${v.marque} ${v.modele}`}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            position={v.cadrage}
          />
          <span aria-hidden className="reflet" />
          {v.exemple && <span className="etiquette absolute top-4 right-4 bg-noir text-white">Exemple</span>}
        </div>
      </div>
      <Prix vehicle={v} className="-mt-6 -ml-1" />
      <div className="flex flex-1 flex-col p-5 pt-4 sm:p-6 sm:pt-4">
        <h3 className="titre text-2xl">
          <Link href={`/acheter/${v.id}`} className="after:absolute after:inset-0">
            {v.marque} {v.modele}
          </Link>
        </h3>
        {v.version && <p className="mt-1 text-gris">{v.version}</p>}
        <dl className="grid grid-cols-2 gap-x-5 pt-5">
          {caracteristiques(v).map(([label, value]) => (
            <div key={label} className="border-t border-ligne py-2.5">
              <dt className="text-sm text-gris">{label}</dt>
              <dd className="leading-snug font-bold tabular-nums">{value || <span className="font-normal text-gris">À compléter</span>}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
