import { isLive } from "@/lib/seo";

/** Version de test : photos d'exemple, qui ne sont pas des véhicules en vente. Retirées dès que NEXT_PUBLIC_SITE_LIVE vaut "true". */
export const apercu = !isLive;

export const photosExemple: Record<string, string> = {
  accueil: "/demo/bmw.webp",
  vendre: "/demo/audi.jpg",
};
