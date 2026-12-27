import Link from "next/link";
import { Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { NavLinks } from "@/components/layout/NavLinks";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { telHref } from "@/lib/format";

export function Header() {
  return (
    <header className="sur-noir sticky top-0 z-40 border-b border-white/12 bg-noir text-white">
      <Container className="flex h-[calc(var(--entete)-1px)] items-center justify-between gap-6">
        <Link href="/" aria-label="Formule Auto France, accueil" className="shrink-0">
          <Logo className="w-28 lg:w-36" />
        </Link>
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <NavLinks />
        </nav>
        <div className="flex items-center gap-3">
          <ButtonLink href={telHref} icon={Phone} className="whitespace-nowrap max-md:hidden">
            Appeler
          </ButtonLink>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
