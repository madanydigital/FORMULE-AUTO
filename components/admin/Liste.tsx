"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { BadgeCheck, ImageOff, type LucideIcon, Pencil, RotateCcw, Star, Trash2, TriangleAlert, X } from "lucide-react";
import { marquerVendu, mettreALaUne, remettreEnLigne, supprimer } from "@/app/admin/actions";
import { Photo } from "@/components/marque/Photo";
import { buttonClasses } from "@/components/ui/Button";
import { Onglets } from "@/components/ui/Onglets";
import type { Ligne } from "@/lib/fiche";
import { formatKm, formatPrice } from "@/lib/format";
import { adressePhoto } from "@/lib/supabase";

export type Message = { texte: string; lien?: string; erreur?: boolean };

const nomDe = (v: Ligne) => `${v.marque} ${v.modele}`;
const bouton = "flex min-h-13 items-center justify-center gap-2 bg-white px-1 font-semibold transition-colors hover:bg-fond disabled:pointer-events-none";

function Action({ icone: Icone, nom, bloque, onClick, className = "", children }: { icone: LucideIcon; nom: string; bloque: boolean; onClick: () => void; className?: string; children: string }) {
  return (
    <button type="button" disabled={bloque} onClick={onClick} className={`${bouton} ${className}`}>
      <Icone aria-hidden className="size-5 shrink-0" />
      {children}
      <span className="sr-only"> : {nom}</span>
    </button>
  );
}

export function Liste({ vehicules, arrivee }: { vehicules: Ligne[]; arrivee?: Message }) {
  const [message, setMessage] = useState(arrivee);
  const [occupe, setOccupe] = useState<string | null>(null);
  const [aSupprimer, setASupprimer] = useState<Ligne | null>(null);
  const [enCours, demarrer] = useTransition();
  const dialogue = useRef<HTMLDialogElement>(null);

  // Le message du formulaire ne revient pas si la page est rechargée
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", "/admin");
  }, []);

  function agir(v: Ligne, action: (id: string) => Promise<string | null>, texte: string) {
    setOccupe(v.id);
    setMessage(undefined);
    demarrer(async () => {
      try {
        const echec = await action(v.id);
        setMessage(echec ? { texte: echec, erreur: true } : { texte: `${nomDe(v)} : ${texte}` });
      } catch (e) {
        // Connexion expirée : Next ouvre la page de connexion
        unstable_rethrow(e);
        setMessage({ texte: "Rien n’a changé. Vérifiez votre connexion internet, puis réessayez.", erreur: true });
      }
    });
  }

  const cartes = (liste: Ligne[], vide: string) =>
    liste.length === 0 ? (
      <p className="bg-white p-7 text-lg text-gris">{vide}</p>
    ) : (
      <ul className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {liste.map((v) => {
          const attente = enCours && occupe === v.id;
          const commun = { nom: nomDe(v), bloque: enCours };
          return (
            <li key={v.id} aria-busy={attente} className={`flex flex-col bg-white transition-opacity ${attente ? "opacity-50" : ""}`}>
              <Link href={`/admin/${v.id}`} prefetch={false} className="flex flex-1 items-center gap-4 p-3 sm:gap-6 sm:p-4">
                <span className="relative block aspect-[4/3] w-28 shrink-0 overflow-hidden bg-carbone min-[22.5rem]:w-34 sm:w-48">
                  {v.photos.length ? (
                    <Photo src={adressePhoto(v.photos[0])} alt="" sizes="192px" cadrage={v.cadrage} entiere={v.photo_entiere} />
                  ) : (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-sm font-semibold text-white/80">
                      <ImageOff aria-hidden className="size-6" />
                      Sans photo
                    </span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="titre block text-xl sm:text-2xl">{nomDe(v)}</span>
                  <span className="titre mt-1.5 block text-xl text-rouge tabular-nums">{v.prix !== null && formatPrice(v.prix)}</span>
                  <span className="mt-1 block text-[0.95rem] text-gris tabular-nums">
                    {v.annee}
                    {v.kilometrage !== null && `, ${formatKm(v.kilometrage)}`}
                  </span>
                </span>
              </Link>
              <div className="grid grid-cols-2 gap-px border-t border-ligne bg-ligne">
                {v.statut === "vendu" && (
                  <Action {...commun} icone={RotateCcw} className="col-span-2" onClick={() => agir(v, remettreEnLigne, "de nouveau en ligne.")}>
                    Remettre en ligne
                  </Action>
                )}
                <Link href={`/admin/${v.id}`} prefetch={false} className={bouton}>
                  <Pencil aria-hidden className="size-5 shrink-0" />
                  Modifier
                  <span className="sr-only"> : {nomDe(v)}</span>
                </Link>
                {v.statut === "en_ligne" && (
                  <>
                    <Action {...commun} icone={BadgeCheck} onClick={() => agir(v, marquerVendu, "vendu, retiré du site.")}>
                      Marquer vendu
                    </Action>
                    {v.a_la_une ? (
                      <span className={`${bouton} pointer-events-none`}>
                        <Star aria-hidden className="size-5 shrink-0 fill-rouge text-rouge" />
                        Déjà à la une
                      </span>
                    ) : (
                      <Action {...commun} icone={Star} onClick={() => agir(v, mettreALaUne, "en grand sur l’accueil.")}>
                        Mettre à la une
                      </Action>
                    )}
                  </>
                )}
                <Action
                  {...commun}
                  icone={Trash2}
                  onClick={() => {
                    setASupprimer(v);
                    dialogue.current?.showModal();
                  }}
                >
                  Supprimer
                </Action>
              </div>
            </li>
          );
        })}
      </ul>
    );

  const enLigne = vehicules.filter((v) => v.statut === "en_ligne");
  const vendus = vehicules.filter((v) => v.statut === "vendu");
  return (
    <>
      <Onglets
        label="Véhicules"
        onglets={[
          { id: "en-ligne", label: `En ligne (${enLigne.length})`, contenu: cartes(enLigne, "Aucun véhicule en ligne pour le moment.") },
          { id: "vendus", label: `Vendus (${vendus.length})`, contenu: cartes(vendus, "Aucun véhicule vendu pour le moment.") },
        ]}
      />

      <div role="status" className="sur-noir fixed inset-x-0 bottom-0 z-30">
        {message && (
          <div className="apparait flex items-center gap-4 border-t-4 border-rouge bg-noir py-3 pr-2 pl-5 text-white sm:pl-8">
            {message.erreur && <TriangleAlert aria-hidden className="size-6 shrink-0 text-rouge-vif" />}
            <p className="flex-1 font-semibold">
              {message.texte}
              {message.lien && (
                <>
                  {" "}
                  <Link href={message.lien} target="_blank" prefetch={false} className="inline-block underline underline-offset-4">
                    Voir la fiche
                  </Link>
                </>
              )}
            </p>
            <button type="button" onClick={() => setMessage(undefined)} className="grid size-12 shrink-0 place-items-center transition-colors hover:bg-rouge">
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer le message</span>
            </button>
          </div>
        )}
      </div>

      <dialog ref={dialogue} aria-labelledby="titre-suppression" className="m-auto w-[calc(100%-2.5rem)] max-w-md bg-white p-6 pt-9 text-texte backdrop:bg-noir/75 sm:p-9 sm:pt-11">
        <span aria-hidden className="absolute top-0 -left-6 h-2.5 w-40 -skew-x-[31.5deg] bg-rouge" />
        <h2 id="titre-suppression" className="titre text-2xl">
          Supprimer {aSupprimer && nomDe(aSupprimer)} ?
        </h2>
        <p className="mt-3">
          La fiche et ses photos seront effacées pour toujours.
          {aSupprimer?.statut === "en_ligne" && " Si le véhicule est vendu, choisissez plutôt « Marquer vendu »."}
        </p>
        <div className="mt-6 grid gap-3">
          <button
            type="button"
            onClick={() => {
              dialogue.current?.close();
              if (aSupprimer) agir(aSupprimer, supprimer, "supprimé.");
            }}
            className={buttonClasses("rouge")}
          >
            Oui, supprimer
          </button>
          <button type="button" autoFocus onClick={() => dialogue.current?.close()} className={buttonClasses("noir")}>
            Annuler
          </button>
        </div>
      </dialog>
    </>
  );
}
