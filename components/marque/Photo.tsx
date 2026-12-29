import Image from "next/image";
import { Monogramme, Traits } from "@/components/marque/Marque";

/**
 * Photo du dossier public/photos, ou emplacement aux couleurs de la marque tant
 * que le fichier n'est pas déposé. Le parent fixe la taille (position relative).
 */
export function Photo({
  src,
  alt,
  sizes,
  parallaxe = false,
  position = "",
  cadrage,
  entiere = false,
  eager = false,
  placeMonogramme = "top-1/2 left-1/2 w-[125%] -translate-x-1/2 -translate-y-1/2",
  placeLegende = "inset-0 flex items-center justify-center",
}: {
  src: string | null;
  alt: string;
  sizes: string;
  parallaxe?: boolean;
  /** Cadrage, ex. object-[50%_70%] */
  position?: string;
  /** Partie visible quand la photo est recadrée : 0 = haut ou gauche, 100 = bas ou droite */
  cadrage?: number;
  /** Photo entière, sans recadrage */
  entiere?: boolean;
  eager?: boolean;
  /** Position du filigrane et de l'étiquette dans l'emplacement vide */
  placeMonogramme?: string;
  placeLegende?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={eager}
        style={cadrage === undefined ? undefined : { objectPosition: `${cadrage}% ${cadrage}%` }}
        className={`${entiere ? "object-contain" : "object-cover"} ${position} ${parallaxe ? "parallaxe" : ""}`}
      />
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden bg-carbone text-white">
      <Monogramme className={`absolute max-w-none text-white/15 ${placeMonogramme}`} />
      <p className={`absolute ${placeLegende}`}>
        <span className="etiquette gap-2.5 bg-noir">
          <Traits className="w-6 text-rouge-vif" />
          Photo à venir
        </span>
      </p>
    </div>
  );
}
