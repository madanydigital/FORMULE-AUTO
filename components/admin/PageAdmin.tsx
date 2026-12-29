import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Bord, Monogramme, Traits } from "@/components/marque/Marque";
import { Container } from "@/components/ui/Container";

/** Haut des pages de l'espace administrateur, puis leur contenu sur fond clair. */
export function PageAdmin({ titre, retour = false, action, children }: { titre: string; retour?: boolean; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <div className="sur-noir relative isolate overflow-hidden bg-noir text-white">
        <Monogramme className="absolute top-[12%] right-[-45%] -z-10 h-[76%] text-white/15 sm:right-[-12%] lg:right-0" />
        <Container className={`pb-7 sm:pb-9 lg:pb-12 ${retour ? "pt-3 lg:pt-6" : "pt-8 lg:pt-14"}`}>
          {retour && (
            <Link href="/admin" className="mb-2 inline-flex min-h-12 items-center gap-2 font-semibold text-white/85 transition-colors hover:text-white">
              <ArrowLeft aria-hidden className="size-5" />
              Mes véhicules
            </Link>
          )}
          <h1 className="titre flex items-start gap-3 text-[min(7.4vw,2.6rem)] uppercase sm:gap-5 lg:text-5xl">
            <Traits className="mt-[0.2em] w-[1.55em] text-rouge" />
            <span className="min-w-0">{titre}</span>
          </h1>
          {action && <div className="mt-6">{action}</div>}
        </Container>
      </div>
      <div className="relative flex flex-1 flex-col">
        <Bord className="bg-noir" ou="40%" />
        {children}
      </div>
    </>
  );
}
