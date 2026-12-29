"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const COUPE = 0.613;

/** Apparitions au défilement et volet entre les pages. Aucun calcul pendant le défilement. */
export function Moteur() {
  const pathname = usePathname();
  const router = useRouter();
  const volet = useRef<HTMLDivElement>(null);

  /* Apparitions : relancé à chaque page */
  useEffect(() => {
    document.documentElement.setAttribute("data-moteur", "");
    const io = new IntersectionObserver(
      (entries) => {
        let rang = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          // Ce qui entre en même temps apparaît en cascade
          el.style.setProperty("--rang", String(Math.min(rang++, 5)));
          el.classList.add("vu");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    document.querySelectorAll<HTMLElement>("[data-vu]:not(.vu)").forEach((el) => {
      if (el.classList.contains("decoupe")) el.style.setProperty("--dx", `${Math.round(el.offsetHeight * COUPE)}px`);
      io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);

  /* La nouvelle page est là : le volet s'ouvre */
  useEffect(() => {
    const v = volet.current;
    if (!v || v.dataset.etat !== "ferme") return;
    v.dataset.etat = "ouvre";
    const t = setTimeout(() => delete v.dataset.etat, 420);
    return () => clearTimeout(t);
  }, [pathname]);

  /* Clic sur un lien interne : le volet se ferme, puis la page change */
  useEffect(() => {
    let secours: ReturnType<typeof setTimeout>;
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!document.documentElement.hasAttribute("data-anim")) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      const v = volet.current;
      if (!a || !v || a.target || a.origin !== location.origin || a.pathname === location.pathname) return;
      // Espace administrateur : un outil de travail, sans attente entre les pages
      if (a.pathname.startsWith("/admin")) return;
      e.preventDefault();
      if (v.dataset.etat === "ferme") return;
      delete v.dataset.etat;
      void v.offsetWidth;
      v.dataset.etat = "ferme";
      setTimeout(() => router.push(a.pathname + a.search + a.hash), 270);
      secours = setTimeout(() => {
        if (v.dataset.etat === "ferme") delete v.dataset.etat;
      }, 3500);
    };
    window.addEventListener("click", clic, true);
    return () => {
      window.removeEventListener("click", clic, true);
      clearTimeout(secours);
    };
  }, [router]);

  return (
    <div ref={volet} aria-hidden className="volet">
      <span />
      <span />
    </div>
  );
}
