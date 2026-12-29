import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileCallBar } from "@/components/layout/MobileCallBar";

/** Autour des pages publiques : en-tête, pied de page et barre d'appel mobile. */
export function Habillage({ children }: { children: React.ReactNode }) {
  return (
    // La marge basse laisse la place à la barre d'appel mobile
    <div className="flex min-h-dvh flex-col pb-[calc(var(--barre)+env(safe-area-inset-bottom))] md:pb-0">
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
    </div>
  );
}
