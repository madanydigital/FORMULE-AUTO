import type { MetadataRoute } from "next";

/**
 * Lecture autorisée même en version de test : Google doit pouvoir lire la consigne
 * « noindex » (next.config.ts et app/layout.tsx) pour ne pas afficher le site.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
