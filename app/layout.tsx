import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Saira } from "next/font/google";
import "./globals.css";
import { amorce } from "@/components/mouvement/amorce";
import { Moteur } from "@/components/mouvement/Moteur";
import { ScriptAmorce } from "@/components/mouvement/ScriptAmorce";
import { isLive, siteUrl } from "@/lib/seo";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });
// Titres : large et italique, dans l'esprit des lettres du logo
const saira = Saira({ subsets: ["latin"], style: "italic", axes: ["wdth"], variable: "--font-saira", display: "swap" });

const title = "Formule Auto France | Achat et vente de véhicules d’occasion à Villefontaine";
const description =
  "Achat et vente de voitures, motos et scooters d’occasion à Villefontaine (38). Véhicules visibles sur place, 23 rue du Vellein. Téléphone : 06 43 82 75 97.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Formule Auto France" },
  description,
  robots: isLive ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", locale: "fr_FR", siteName: "Formule Auto France", title, description },
  // Nom sous l’icône de l’écran d’accueil (iPhone). capable: false : le site s’ouvre toujours dans Safari
  appleWebApp: { capable: false, title: "Formule Auto" },
};

export const viewport: Viewport = { themeColor: "#020307", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning : le script d'amorce pose des attributs sur <html> avant React
    <html lang="fr" data-scroll-behavior="smooth" className={`${hanken.variable} ${saira.variable}`} suppressHydrationWarning>
      <head>
        <ScriptAmorce code={`(${amorce.toString()})()`} />
      </head>
      <body className="bg-noir font-sans text-texte antialiased">
        {children}
        <Moteur />
      </body>
    </html>
  );
}
