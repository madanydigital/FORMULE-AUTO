"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "@/components/marque/Photo";

const bouton = "grid size-12 place-items-center bg-noir/75 text-white transition-colors hover:bg-rouge";

/** Photos d'une fiche : miniatures, flèches, glissement du doigt, et plein écran au choix (<dialog> natif, touche Échap). */
export function Galerie({ photos, nom, cadrage, entiere }: { photos: string[]; nom: string; cadrage?: number; entiere?: boolean }) {
  const [n, setN] = useState(0);
  const [plein, setPlein] = useState(false);
  const dialogue = useRef<HTMLDialogElement>(null);
  const depart = useRef<{ x: number; y: number } | null>(null);
  const plusieurs = photos.length > 1;
  const aller = (pas: number) => setN((i) => (i + pas + photos.length) % photos.length);

  function ouvrir() {
    setPlein(true);
    dialogue.current?.showModal();
  }
  const clavier = (e: React.KeyboardEvent) => {
    if (!plusieurs || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    e.preventDefault();
    aller(e.key === "ArrowRight" ? 1 : -1);
  };
  const glissement = {
    onTouchStart: (e: React.TouchEvent) => {
      depart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!depart.current || !plusieurs) return;
      const dx = e.changedTouches[0].clientX - depart.current.x;
      const dy = e.changedTouches[0].clientY - depart.current.y;
      depart.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(dx < 0 ? 1 : -1);
    },
  };

  const legende = `${nom}, photo ${n + 1} sur ${photos.length}`;
  const fleches = plusieurs && (
    <>
      <button type="button" onClick={() => aller(-1)} className={`${bouton} absolute top-1/2 left-0 -translate-y-1/2`}>
        <ChevronLeft aria-hidden className="size-7" />
        <span className="sr-only">Photo précédente</span>
      </button>
      <button type="button" onClick={() => aller(1)} className={`${bouton} absolute top-1/2 right-0 -translate-y-1/2`}>
        <ChevronRight aria-hidden className="size-7" />
        <span className="sr-only">Photo suivante</span>
      </button>
    </>
  );

  if (!photos.length) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo src={null} alt={nom} sizes="100vw" />
      </div>
    );
  }
  return (
    <div>
      <div className="relative aspect-[4/3] touch-pan-y overflow-hidden bg-carbone" onKeyDown={clavier} {...glissement}>
        <button type="button" onClick={ouvrir} aria-haspopup="dialog" className="absolute inset-0 cursor-zoom-in focus-visible:-outline-offset-4">
          {/* La première photo est cadrée sur le véhicule ; les autres sont montrées entières */}
          <Photo key={n} src={photos[n]} alt={legende} cadrage={n === 0 ? cadrage : undefined} entiere={n > 0 || entiere} sizes="(min-width: 1024px) 720px, 100vw" eager={n === 0} />
          <span className="absolute right-0 bottom-0 flex h-11 items-center gap-2.5 bg-noir/75 px-4 text-[0.95rem] font-semibold text-white">
            <Maximize2 aria-hidden className="size-4.5" />
            Plein écran
          </span>
        </button>
        {fleches}
      </div>
      <p aria-live="polite" className="sr-only">
        {legende}
      </p>

      {plusieurs && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setN(i)}
                aria-label={`Afficher la photo ${i + 1}`}
                aria-current={i === n}
                className="relative block aspect-[3/4] w-full overflow-hidden after:absolute after:inset-0 after:border-rouge after:transition-[border-width] hover:after:border-2 aria-[current=true]:after:border-4"
              >
                <Photo src={src} alt="" sizes="(min-width: 1024px) 170px, 25vw" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogue}
        aria-label={`Photos : ${nom}`}
        onClose={() => setPlein(false)}
        onKeyDown={clavier}
        className="plein-ecran sur-noir m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-noir text-white"
      >
        {plein && (
          <div className="flex h-full flex-col">
            <div className="flex h-14 shrink-0 items-center justify-between pl-5">
              <p className="font-semibold tabular-nums">
                {n + 1} / {photos.length}
              </p>
              <button type="button" onClick={() => dialogue.current?.close()} className="flex h-14 items-center gap-2.5 px-5 font-semibold transition-colors hover:bg-rouge">
                Fermer
                <X aria-hidden className="size-6" />
              </button>
            </div>
            <div className="relative min-h-0 flex-1 touch-pan-y" {...glissement}>
              <Photo key={n} src={photos[n]} alt={legende} entiere sizes="100vw" />
              {fleches}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
