"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
import { buttonClasses, ButtonLink } from "@/components/ui/Button";
import { site } from "@/data/site";
import { telHref } from "@/lib/format";
import {
  boites,
  carburants,
  type Champ,
  champs,
  champsPar,
  controler,
  type Erreurs,
  estFacultatif,
  estType,
  types,
  type TypeDemande,
  type Valeurs,
} from "@/lib/demande";

const attributs: Partial<Record<Champ, React.InputHTMLAttributes<HTMLInputElement>>> = {
  recherche: { placeholder: "Marque, modèle…" },
  budget: { inputMode: "numeric", placeholder: "En euros" },
  annee: { inputMode: "numeric", maxLength: 4 },
  kilometrage: { inputMode: "numeric" },
  nom: { autoComplete: "name" },
  telephone: { type: "tel", autoComplete: "tel" },
  email: { type: "email", autoComplete: "email" },
};
const options: Partial<Record<Champ, string[]>> = { carburant: carburants, boite: boites };
const longs: Champ[] = ["message", "etat"];
const pleineLargeur: Champ[] = ["message", "etat"];

/** /contact?type=acheter ou ?type=vendre présélectionne le choix. */
export function FormulaireDepuisAdresse({ actif }: { actif: boolean }) {
  const type = useSearchParams().get("type");
  return <Formulaire key={type} actif={actif} initial={estType(type) ? type : null} />;
}

export function Formulaire({ actif, initial = null }: { actif: boolean; initial?: TypeDemande | null }) {
  const [type, setType] = useState<TypeDemande | null>(initial);
  const [valeurs, setValeurs] = useState<Valeurs>({});
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [etat, setEtat] = useState<"saisie" | "envoi" | "parti">("saisie");
  const [echec, setEchec] = useState<string | null>(null);
  const piege = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (etat === "parti" || echec) message.current?.focus();
  }, [etat, echec]);

  function changer(c: Champ, valeur: string) {
    setValeurs((v) => ({ ...v, [c]: valeur }));
    if (erreurs[c]) setErreurs((e) => ({ ...e, [c]: undefined }));
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!type || etat === "envoi") return;
    setEchec(null);
    const err = controler(type, valeurs);
    setErreurs(err);
    const premier = champsPar[type].find((c) => err[c]);
    if (premier) {
      document.getElementById(`champ-${premier}`)?.focus();
      return;
    }
    setEtat("envoi");
    const secours = "Votre message n’est pas parti. Appelez-nous, ce sera plus rapide.";
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...valeurs, type, site: piege.current?.value }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; message?: string; erreurs?: Erreurs };
      if (r.ok && j.ok) return setEtat("parti");
      setErreurs(j.erreurs ?? {});
      setEchec(j.message ?? secours);
    } catch {
      setEchec(secours);
    }
    setEtat("saisie");
  }

  if (etat === "parti") {
    return (
      <div className="apparait py-6">
        <p ref={message} tabIndex={-1} className="titre text-2xl outline-none sm:text-3xl">
          Votre message est parti
        </p>
        <p className="mt-3 text-lg text-gris">Nous vous recontacterons au numéro indiqué.</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={envoyer}>
      {!actif && (
        <div className="mb-8 border-l-4 border-rouge bg-fond p-5">
          <p className="font-bold">Le formulaire n’est pas encore en service.</p>
          <p className="mt-1">
            Aucun message ne peut partir d’ici pour le moment. Appelez-nous au{" "}
            <a href={telHref} className="font-bold whitespace-nowrap underline underline-offset-4">
              {site.phone.display}
            </a>
            .
          </p>
        </div>
      )}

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
            {champsPar[type].map((c) => {
              const id = `champ-${c}`;
              const commun = {
                id,
                name: c,
                value: valeurs[c] ?? "",
                className: "champ",
                "aria-required": !estFacultatif(type, c),
                "aria-invalid": Boolean(erreurs[c]),
                "aria-describedby": erreurs[c] ? `${id}-erreur` : undefined,
              };
              return (
                <div key={c} className={pleineLargeur.includes(c) ? "sm:col-span-2" : ""}>
                  <label htmlFor={id} className="mb-1.5 block font-semibold">
                    {champs[c]}
                    {estFacultatif(type, c) && <span className="font-normal text-gris"> (facultatif)</span>}
                  </label>
                  {options[c] ? (
                    <select {...commun} onChange={(e) => changer(c, e.target.value)}>
                      <option value="">Choisir</option>
                      {options[c].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : longs.includes(c) ? (
                    <textarea
                      {...commun}
                      rows={c === "etat" ? 3 : 4}
                      placeholder={c === "etat" ? "Entretien, défauts éventuels, contrôle technique" : undefined}
                      onChange={(e) => changer(c, e.target.value)}
                    />
                  ) : (
                    <input {...commun} {...attributs[c]} onChange={(e) => changer(c, e.target.value)} />
                  )}
                  {erreurs[c] && (
                    <p id={`${id}-erreur`} className="mt-1.5 text-[0.95rem] font-semibold text-rouge">
                      {erreurs[c]}
                    </p>
                  )}
                </div>
              );
            })}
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
            <button type="submit" disabled={etat === "envoi"} className={buttonClasses("rouge", "max-sm:w-full disabled:opacity-60")}>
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
