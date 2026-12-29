import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Saira } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileCallBar } from "@/components/layout/MobileCallBar";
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
};

export const viewport: Viewport = { themeColor: "#020307", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning : le script d'amorce pose des attributs sur <html> avant React
    <html lang="fr" data-scroll-behavior="smooth" className={`${hanken.variable} ${saira.variable}`} suppressHydrationWarning>
      <head>
        <ScriptAmorce code={`(${amorce.toString()})()`} />
      </head>
      {/* La marge basse laisse la place à la barre d'appel mobile */}
      <body className="flex min-h-dvh flex-col bg-noir pb-[calc(var(--barre)+env(safe-area-inset-bottom))] font-sans text-texte antialiased md:pb-0">
        <a
          href="#contenu"
          className="sr-only bg-white px-4 py-3 font-semibold text-noir focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-80"
        >
          Aller au contenu
        </a>
        <Header />
        <main id="contenu" tabIndex={-1} className="flex-1 bg-white">
          {children}
        </main>
        <Footer />
        <MobileCallBar />
        <Moteur />
      </body>
    </html>
  );
}
