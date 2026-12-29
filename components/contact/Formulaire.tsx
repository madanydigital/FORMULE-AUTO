"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
import { AvisFormulaire } from "@/components/contact/AvisFormulaire";
import { ChampSaisie } from "@/components/contact/ChampSaisie";
import { MessageParti } from "@/components/contact/MessageParti";
import { buttonClasses, ButtonLink } from "@/components/ui/Button";
import { site } from "@/data/site";
import { type Champ, champsPar, controler, type Erreurs, estAffiche, estType, types, type TypeDemande, type Valeurs } from "@/lib/demande";
import { telHref } from "@/lib/format";
import { poster } from "@/lib/poster";

/**
 * /contact?type=acheter ou ?type=vendre présélectionne le choix.
 * Avec &apercu=1, l'envoi est simulé pour montrer l'animation : rien ne part, et c'est écrit.
 */
export function FormulaireDepuisAdresse({ actif }: { actif: boolean }) {
  const adresse = useSearchParams();
  const type = adresse.get("type");
  return <Formulaire key={type} actif={actif} apercu={adresse.get("apercu") === "1"} initial={estType(type) ? type : null} />;
}

export function Formulaire({ actif, apercu = false, initial = null }: { actif: boolean; apercu?: boolean; initial?: TypeDemande | null }) {
  const [type, setType] = useState<TypeDemande | null>(initial);
  const [valeurs, setValeurs] = useState<Valeurs>({});
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [etat, setEtat] = useState<"saisie" | "envoi" | "parti">("saisie");
  const [echec, setEchec] = useState<string | null>(null);
  const piege = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (echec) message.current?.focus();
  }, [echec]);

  function changer(c: Champ, valeur: string) {
    setValeurs((v) => ({ ...v, [c]: valeur }));
    if (erreurs[c]) setErreurs((e) => ({ ...e, [c]: undefined }));
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!type || etat === "envoi") return;
    setEchec(null);
    if (apercu) {
      setErreurs({});
      setEtat("envoi");
      await new Promise((r) => setTimeout(r, 1300));
      return setEtat("parti");
    }
    const err = controler(type, valeurs);
    setErreurs(err);
    const premier = champsPar[type].find((c) => err[c]);
    if (premier) {
      document.getElementById(`champ-${premier}`)?.focus();
      return;
    }
    setEtat("envoi");
    const refus = await poster(type, valeurs, { site: piege.current?.value });
    if (!refus) return setEtat("parti");
    setErreurs(refus.erreurs);
    setEchec(refus.echec);
    setEtat("saisie");
  }

  if (etat === "parti") {
    return <MessageParti revoir={apercu ? () => setEtat("saisie") : undefined} />;
  }

  return (
    <form noValidate onSubmit={envoyer}>
      <AvisFormulaire actif={actif} apercu={apercu} />

      <fieldset>
        <legend className="mb-3 font-bold">Vous souhaitez</legend>
        <div className={`grid ${type ? "grid-cols-3 gap-1 px-4" : "gap-2 px-6"}`}>
          {types.map((t) => (
            <label key={t.value} className="relative cursor-pointer">
              <input
                type="radio"
                name="type"
                value={t.value}
                checked={type === t.value}
                onChange={() => {
                  setType(t.value);
                  setErreurs({});
                  setEchec(null);
                }}
                className="peer sr-only"
              />
              <span className={`titre relative isolate flex items-center justify-center ${type ? "h-14 text-[min(4.2vw,1.2rem)]" : "h-19 text-2xl"} transition-colors duration-200 peer-checked:text-white peer-focus-visible:underline peer-focus-visible:decoration-3 peer-focus-visible:underline-offset-6 before:absolute before:inset-0 before:-z-10 before:-skew-x-[31.5deg] before:bg-fond before:transition-colors before:duration-200 peer-checked:before:bg-rouge hover:before:bg-ligne peer-checked:hover:before:bg-rouge`}>
                {t.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {!type && <p className="mt-6 text-gris">Choisissez une réponse pour afficher les champs utiles.</p>}

      {type && (
        <div key={type} className="apparait mt-8">
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            {champsPar[type].filter((c) => estAffiche(c, valeurs)).map((c) => (
              <ChampSaisie key={c} formule={type} champ={c} valeur={valeurs[c]} erreur={erreurs[c]} changer={changer} />
            ))}
          </div>

          <div aria-hidden className="absolute -left-[9999px]">
            <input ref={piege} type="text" name="site" tabIndex={-1} autoComplete="off" />
          </div>

          <p className="mt-6 text-[0.95rem] text-gris">
            Ces informations servent uniquement à répondre à votre demande.{" "}
            <Link href="/confidentialite" className="underline underline-offset-4 hover:text-texte">
              Confidentialité
            </Link>
          </p>

          {echec && (
            <p ref={message} tabIndex={-1} role="alert" className="mt-5 border-l-4 border-rouge bg-fond p-4 font-semibold outline-none">
              {echec}{" "}
              <a href={telHref} className="whitespace-nowrap underline underline-offset-4">
                {site.phone.display}
              </a>
            </p>
          )}

          {/* Tant que l'envoi n'est pas configuré, le serveur refuse et le message le dit. */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="submit" disabled={etat === "envoi"} className={buttonClasses("rouge", `max-sm:w-full ${etat === "envoi" ? "btn-envoi" : ""}`)}>
              {etat === "envoi" ? "Envoi en cours" : "Envoyer ma demande"}
            </button>
            <ButtonLink href={telHref} variant="noir" icon={Phone} className="max-sm:w-full">
              Appeler
            </ButtonLink>
          </div>
        </div>
      )}
    </form>
  );
}
