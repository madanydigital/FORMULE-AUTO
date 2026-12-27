"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Menu, Phone, X } from "lucide-react";
import { mainNav } from "@/data/navigation";
import { isActive } from "@/components/layout/NavLinks";
import { Traits } from "@/components/marque/Marque";
import { ButtonLink } from "@/components/ui/Button";
import { EtatOuverture } from "@/components/ui/EtatOuverture";
import { Logo } from "@/components/ui/Logo";
import { telHref } from "@/lib/format";

const bouton = "flex size-12 items-center justify-center bg-white/12 text-white transition-colors hover:bg-rouge";

/** <dialog> natif : le navigateur gère le focus et la touche Échap. */
export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const close = () => ref.current?.close();

  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => ref.current?.showModal()} aria-haspopup="dialog" aria-controls="menu-mobile" className={bouton}>
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Ouvrir le menu</span>
      </button>

      <dialog
        id="menu-mobile"
        ref={ref}
        aria-label="Menu"
        className="menu-mobile sur-noir bg-noir text-white"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div>
          <div className="flex h-(--entete) items-center justify-between px-5 sm:px-8">
            <Logo className="w-28" />
            <button type="button" onClick={close} className={bouton}>
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer le menu</span>
            </button>
          </div>
          <nav aria-label="Menu mobile" className="px-5 pt-3 pb-5 sm:px-8">
            <ul>
              {mainNav.map((item) => {
                const actif = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="border-t border-white/15">
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={actif ? "page" : undefined}
                      className="group titre flex min-h-15 items-center gap-3 text-2xl uppercase"
                    >
                      <Traits className="hidden w-8 text-rouge-vif group-aria-[current=page]:block" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="border-t border-white/15 px-5 py-5 sm:px-8">
            <EtatOuverture />
            <ButtonLink href={telHref} icon={Phone} className="mt-4">
              Appeler
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </div>
  );
}
