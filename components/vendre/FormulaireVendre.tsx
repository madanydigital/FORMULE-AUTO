"use client";

import { ArrowLeft, Phone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AvisFormulaire } from "@/components/contact/AvisFormulaire";
import { ChampSaisie } from "@/components/contact/ChampSaisie";
import { MessageParti } from "@/components/contact/MessageParti";
import { buttonClasses, ButtonLink } from "@/components/ui/Button";
import { Photos } from "@/components/vendre/Photos";
import { site } from "@/data/site";
import { type Champ, controler, type Erreurs, estAffiche, etapesDossier as etapes, type Valeurs } from "@/lib/demande";
import { telHref } from "@/lib/format";
import { poster } from "@/lib/poster";

/** /vendre?apercu=1 montre l'animation d'envoi sans rien envoyer. */
export function FormulaireVendreDepuisAdresse({ actif }: { actif: boolean }) {
  return <FormulaireVendre actif={actif} apercu={useSearchParams().get("apercu") === "1"} />;
}

export function FormulaireVendre({ actif, apercu = false }: { actif: boolean; apercu?: boolean }) {
  const [etape, setEtape] = useState(0);
  const [valeurs, setValeurs] = useState<Valeurs>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [etat, setEtat] = useState<"saisie" | "envoi" | "parti">("saisie");
  const [echec, setEchec] = useState<string | null>(null);
  const piege = useRef<HTMLInputElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const message = useRef<HTMLParagraphElement>(null);
  const derniere = etape === etapes.length - 1;

  useEffect(() => {
    if (echec) message.current?.focus();
  }, [echec]);

  function changer(c: Champ, valeur: string) {
    setValeurs((v) => ({ ...v, [c]: valeur }));
    if (erreurs[c]) setErreurs((e) => ({ ...e, [c]: undefined }));
  }

  /** Change d'étape et remonte au titre, pour ne pas laisser le visiteur en bas du formulaire. */
  function aller(n: number) {
    setEtape(n);
    setEchec(null);
    requestAnimationFrame(() => {
      titre.current?.focus({ preventScroll: true });
      document.getElementById("formulaire")?.scrollIntoView({ block: "start" });
    });
  }

  /** Affiche les erreurs et va au premier champ à corriger. */
  function montrer(err: Erreurs) {
    setErreurs(err);
    const n = etapes.findIndex((e) => e.champs.some((c) => err[c]));
    if (n < 0) return false;
    if (n !== etape) setEtape(n);
    const premier = etapes[n].champs.find((c) => err[c]);
    requestAnimationFrame(() => document.getElementById(`champ-${premier}`)?.focus());
    return true;
  }

  async function valider(e: React.FormEvent) {
    e.preventDefault();
    if (etat === "envoi") return;
    setEchec(null);
    const toutes = controler("dossier", valeurs);
    if (!derniere) {
      const ici = Object.fromEntries(etapes[etape].champs.filter((c) => toutes[c]).map((c) => [c, toutes[c]])) as Erreurs;
      if (apercu || !montrer(ici)) {
        setErreurs({});
        aller(etape + 1);
      }
      return;
    }
    if (!apercu && montrer(toutes)) return;
    setEtat("envoi");
    if (apercu) {
      await new Promise((r) => setTimeout(r, 1300));
      return setEtat("parti");
    }
    const refus = await poster("dossier", valeurs, { site: piege.current?.value, photos: photos.map((p) => p.slice(p.indexOf(",") + 1)) });
    if (!refus) return setEtat("parti");
    setEtat("saisie");
    if (!montrer(refus.erreurs)) setEchec(refus.echec);
  }

  if (etat === "parti") return <MessageParti mascotte={false} revoir={apercu ? () => setEtat("saisie") : undefined} />;

  return (
    <form noValidate onSubmit={valider}>
      <AvisFormulaire actif={actif} apercu={apercu} />

      <ol className="flex gap-2 px-1" aria-label="Avancement">
        {etapes.map((e, i) => (
          <li key={e.titre} aria-current={i === etape ? "step" : undefined} className="flex-1">
            <div className="jauge">
              <span style={{ transform: `scaleX(${i <= etape ? 1 : 0})` }} />
            </div>
            <span className={`mt-2.5 block text-[0.95rem] leading-tight ${i === etape ? "font-bold" : "text-gris"}`}>{e.titre}</span>
          </li>
        ))}
      </ol>

      <div key={etape} className="apparait mt-8">
        <h3 ref={titre} tabIndex={-1} className="mb-5 text-lg font-bold outline-none">
          Étape {etape + 1} sur {etapes.length} : {etapes[etape].titre.toLowerCase()}
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          {etapes[etape].champs.filter((c) => estAffiche(c, valeurs)).map((c) => (
            <ChampSaisie key={c} formule="dossier" champ={c} valeur={valeurs[c]} erreur={erreurs[c]} changer={changer} />
          ))}
          {etape === 1 && <Photos photos={photos} changer={setPhotos} />}
        </div>
        {derniere && <p className="mt-6 text-[0.95rem] text-gris">Ces informations servent uniquement à répondre à votre demande.</p>}
      </div>

      <div aria-hidden className="absolute -left-[9999px]">
        <input ref={piege} type="text" name="site" tabIndex={-1} autoComplete="off" />
      </div>

      {echec && (
        <p ref={message} tabIndex={-1} role="alert" className="mt-5 border-l-4 border-rouge bg-fond p-4 font-semibold outline-none">
          {echec}{" "}
          <a href={telHref} className="whitespace-nowrap underline underline-offset-4">
            {site.phone.display}
          </a>
        </p>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={etat === "envoi"} className={buttonClasses("rouge", `max-sm:w-full ${etat === "envoi" ? "btn-envoi" : ""}`)}>
          {etat === "envoi" ? "Envoi en cours" : derniere ? "Envoyer ma demande" : "Continuer"}
        </button>
        {derniere && (
          <ButtonLink href={telHref} variant="noir" icon={Phone} className="max-sm:w-full">
            Appeler
          </ButtonLink>
        )}
        {etape > 0 && etat !== "envoi" && (
          <button type="button" onClick={() => aller(etape - 1)} className="inline-flex min-h-12 items-center justify-center gap-2 px-3 font-semibold underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden className="size-5" />
            Retour
          </button>
        )}
      </div>
    </form>
  );
}
