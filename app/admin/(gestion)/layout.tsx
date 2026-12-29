import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { deconnecter } from "@/app/admin/actions";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

const lien = "flex h-12 items-center gap-2 px-2.5 text-[0.95rem] font-semibold text-white/85 transition-colors hover:text-white sm:px-4 sm:text-base";

/** Autour des pages réservées à l'administrateur : logo, lien vers le site et déconnexion. */
export default function GestionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sur-noir border-b border-white/12 bg-noir text-white">
        <Container className="flex h-[calc(var(--entete)-1px)] items-center justify-between gap-2">
          <Link href="/admin" className="shrink-0">
            <Logo className="w-28 lg:w-36" />
            <span className="sr-only">, mes véhicules</span>
          </Link>
          <div className="-mr-2.5 flex items-center">
            <Link href="/" target="_blank" prefetch={false} className={lien}>
              <ExternalLink aria-hidden className="size-4.5 max-sm:hidden" />
              Voir le site
              <span className="sr-only"> (nouvel onglet)</span>
            </Link>
            <form action={deconnecter}>
              <button type="submit" className={lien}>
                <LogOut aria-hidden className="size-4.5 max-sm:hidden" />
                Déconnexion
              </button>
            </form>
          </div>
        </Container>
      </header>
      <main className="flex flex-1 flex-col bg-fond">{children}</main>
    </div>
  );
}
