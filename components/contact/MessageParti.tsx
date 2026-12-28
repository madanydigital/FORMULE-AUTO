"use client";

import { useEffect, useRef } from "react";
import { Monogramme, Traits } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";

const rang = (i: number) => ({ ["--i" as string]: i });

/** Confirmation d'envoi : volet noir à la coupe FA, les deux traits, le titre, puis la mascotte. */
export function MessageParti({ revoir, mascotte = true }: { revoir?: () => void; mascotte?: boolean }) {
  const volet = useRef<HTMLDivElement>(null);
  const titre = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    titre.current?.focus({ preventScroll: true });
    volet.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div ref={volet} className="parti sur-noir relative isolate -mx-5 -mb-5 overflow-hidden bg-noir text-white sm:-mx-10 sm:-mb-10 lg:-mx-12 lg:-mb-12">
      <div className={`flex flex-col p-6 pt-10 sm:min-h-[26rem] sm:justify-center sm:p-10 ${mascotte ? "sm:pr-[15.5rem]" : "pb-12"}`}>
        <Traits className="parti-traits w-24 text-rouge" />
        <p ref={titre} tabIndex={-1} role="status" className="titre mt-6 text-[min(9.5vw,2.3rem)] uppercase outline-none sm:text-4xl">
          <span className="masque parti-ligne" style={rang(0)}>
            <span>Votre message</span>
          </span>{" "}
          <span className="masque parti-ligne" style={rang(1)}>
            <span>est parti</span>
          </span>
        </p>
        <p className="parti-texte mt-4 max-w-sm text-lg text-white/80">Nous vous recontacterons au numéro indiqué.</p>
        {revoir && (
          <p className="parti-texte mt-6 text-[0.95rem] text-white/70">
            Aperçu : aucun message n’a été envoyé.{" "}
            <button type="button" onClick={revoir} className="font-bold text-white underline underline-offset-4">
              Revoir l’animation
            </button>
          </p>
        )}
      </div>
      {mascotte ? (
        <Mascotte pose="pouce" className="parti-mascotte ml-auto mr-6 h-60 sm:absolute sm:right-6 sm:bottom-0 sm:mr-0 sm:h-80" />
      ) : (
        <Monogramme className="absolute -right-24 bottom-6 -z-10 h-1/2 text-white/20" />
      )}
    </div>
  );
}
