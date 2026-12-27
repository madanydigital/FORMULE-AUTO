"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonClasses } from "@/components/ui/Button";
import { site } from "@/data/site";
import { mapEmbedUrl } from "@/lib/format";

/** Google Maps, chargé seulement au clic : aucun cookie Google avant l'accord du visiteur. */
export function Carte({ className = "", ouverte = "", large = false }: { className?: string; /** Pleine largeur : le contenu s'aligne sur la page */ large?: boolean; /** Hauteur une fois la carte affichée */ ouverte?: string }) {
  const [visible, setVisible] = useState(false);
  const { street, postalCode, city } = site.address;
  return (
    <div className={`sur-noir relative overflow-hidden bg-carbone text-white ${visible ? ouverte : className}`}>
      {visible ? (
        <iframe
          title={`Carte Google Maps : ${street}, ${postalCode} ${city}`}
          src={mapEmbedUrl}
          className="absolute inset-0 size-full border-0"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <>
          <div aria-hidden className="absolute inset-y-0 -right-60 left-[62%] origin-bottom-left -skew-x-[31.5deg] bg-rouge max-md:hidden" />
          <MapPin aria-hidden className="absolute top-1/2 right-[7%] size-28 -translate-y-1/2 max-md:hidden lg:size-36" strokeWidth={1.25} />
          <Container className={`relative flex h-full flex-col items-start justify-center gap-5 ${large ? "" : "sm:!px-12"}`}>
            <p className="titre text-2xl sm:text-4xl">
              {street}
              <br />
              {postalCode} {city}
            </p>
            <button type="button" onClick={() => setVisible(true)} className={buttonClasses("rouge")}>
              <MapPin aria-hidden className="size-5" />
              Afficher la carte
            </button>
            <p className="max-w-sm text-sm text-white/70">
              La carte est fournie par Google Maps, qui peut déposer des cookies à l’affichage.
            </p>
          </Container>
        </>
      )}
    </div>
  );
}
