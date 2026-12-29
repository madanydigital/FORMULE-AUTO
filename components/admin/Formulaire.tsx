"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { enregistrer } from "@/app/admin/actions";
import { Case } from "@/components/admin/Case";
import { type Avancement, type PhotoSaisie, Photos } from "@/components/admin/Photos";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { convertir, type Detail, detailsProposes, type Erreurs, historiquePropose, type Ligne, type Saisie, saisieDepuis } from "@/lib/fiche";
import { adressePhoto } from "@/lib/supabase";
import { boites, carburants, genres } from "@/lib/types";

/** Dans l'ordre de la page, pour aller à la première erreur. */
const obligatoires = ["marque", "modele", "annee", "kilometrage", "carburant", "boite", "prix", "annonce"] as const;
const ECHEC_ENVOI = "L’envoi n’a pas abouti. Rien n’est perdu : vérifiez votre connexion internet, puis réessayez.";

/** Envoie une photo, avec un second essai si le réseau coupe. */
async function envoyerPhoto(image: Blob): Promise<string> {
  for (let essai = 1; ; essai++) {
    const r = await fetch("/admin/photos", { method: "POST", body: image }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { nom?: string; message?: string } | null | undefined;
    if (j?.nom) return j.nom;
    if (essai === 2 || (r && r.status < 500)) throw new Error(j?.message ?? ECHEC_ENVOI);
  }
}

/** Panneau blanc à languette rouge, comme sur la page Contact. */
function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-white p-5 pt-9 sm:p-8 sm:pt-11">
      <span aria-hidden className="absolute top-0 -left-6 h-2.5 w-40 -skew-x-[31.5deg] bg-rouge" />
      <h2 className="titre mb-5 text-2xl uppercase sm:text-3xl">{titre}</h2>
      {children}
    </section>
  );
}

function Champ({ id, nom, facultatif = false, erreur, large = false, children }: { id: string; nom: string; facultatif?: boolean; erreur?: string; large?: boolean; children: React.ReactNode }) {
  return (
    <div className={large ? "sm:col-span-2" : ""}>
      <label htmlFor={`champ-${id}`} className="mb-1.5 block font-semibold">
        {nom}
        {facultatif && <span className="font-normal text-gris"> (facultatif)</span>}
      </label>
      {children}
      <Erreur id={id} texte={erreur} />
    </div>
  );
}
const Erreur = ({ id, texte }: { id: string; texte?: string }) =>
  texte ? (
    <p id={`champ-${id}-erreur`} className="mt-1.5 text-[0.95rem] font-semibold text-rouge">
      {texte}
    </p>
  ) : null;

/** Réponse courte : des boutons plutôt qu'une liste. */
function Boutons<T extends string>({ id, nom, choix, valeur, erreur, changer }: { id: string; nom: string; choix: readonly T[]; valeur: string; erreur?: string; changer: (v: T) => void }) {
  return (
    <fieldset aria-describedby={erreur ? `champ-${id}-erreur` : undefined} className="min-w-0 sm:col-span-2">
      <legend className="mb-1.5 font-semibold">{nom}</legend>
      <div className="flex gap-2">
        {choix.map((c, i) => (
          <label key={c} className="flex-1 cursor-pointer">
            <input type="radio" id={i === 0 ? `champ-${id}` : undefined} name={id} checked={valeur === c} onChange={() => changer(c)} className="peer sr-only" />
            <span className="reponse">{c}</span>
          </label>
        ))}
      </div>
      <Erreur id={id} texte={erreur} />
    </fieldset>
  );
}

/** Lignes « nom, valeur » : celles proposées, puis celles que l'on ajoute. */
function Lignes({ id, lignes, exemples, changer }: { id: string; lignes: Detail[]; exemples: Record<string, string>; changer: (l: Detail[]) => void }) {
  const modifier = (i: number, d: Partial<Detail>) => changer(lignes.map((l, j) => (j === i ? { ...l, ...d } : l)));
  return (
    <div className="grid gap-4">
      {lignes.map((l, i) => (
        <div key={i}>
          {l.libre ? (
            <input aria-label="Nom de l’information" value={l.nom} placeholder="Ex. Pneus" onChange={(e) => modifier(i, { nom: e.target.value })} className="champ mb-1.5 border-dashed font-semibold" />
          ) : (
            <label htmlFor={`${id}-${i}`} className="mb-1.5 block font-semibold">
              {l.nom}
            </label>
          )}
          <input id={`${id}-${i}`} aria-label={l.libre ? l.nom || "Information" : undefined} value={l.valeur} placeholder={exemples[l.nom]} onChange={(e) => modifier(i, { valeur: e.target.value })} className="champ" />
        </div>
      ))}
      <button type="button" onClick={() => changer([...lignes, { nom: "", valeur: "", libre: true }])} className="flex min-h-12 items-center gap-2 justify-self-start font-semibold underline-offset-4 hover:text-rouge hover:underline">
        <Plus aria-hidden className="size-5 text-rouge" />
        Ajouter une ligne
      </button>
    </div>
  );
}

/** Ajout (sans `vehicule`) ou modification d'un véhicule. */
export function Formulaire({ vehicule }: { vehicule?: Ligne }) {
  const router = useRouter();
  const [saisie, setSaisie] = useState(() => saisieDepuis(vehicule));
  const [photos, setPhotos] = useState<PhotoSaisie[]>(() => saisie.photos.map((nom) => ({ nom, src: adressePhoto(nom) })));
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [echec, setEchec] = useState<string | null>(null);
  const [plus, setPlus] = useState(false);
  const [modifie, setModifie] = useState(false);
  const [preparation, setPreparation] = useState<Avancement | null>(null);
  const [envoi, setEnvoi] = useState<Avancement | null>(null);
  const formulaire = useRef<HTMLFormElement>(null);

  const changer = (valeurs: Partial<Saisie>) => {
    setModifie(true);
    setSaisie((s) => ({ ...s, ...valeurs }));
    setErreurs((e) => ({ ...e, ...Object.fromEntries(Object.keys(valeurs).map((c) => [c, undefined])) }));
  };

  // Quitter la page par erreur ne doit pas faire perdre la saisie
  useEffect(() => {
    if (!modifie) return;
    const fermeture = (e: BeforeUnloadEvent) => e.preventDefault();
    const clic = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (a && !a.target && !window.confirm("Quitter sans enregistrer ? Vos changements seront perdus.")) e.preventDefault();
    };
    window.addEventListener("beforeunload", fermeture);
    window.addEventListener("click", clic, true);
    return () => {
      window.removeEventListener("beforeunload", fermeture);
      window.removeEventListener("click", clic, true);
    };
  }, [modifie]);

  function montrerErreurs(e: Erreurs) {
    setErreurs(e);
    const premiere = obligatoires.find((c) => e[c]);
    if (premiere === "annonce") setPlus(true);
    // Après l'affichage : le bloc « Plus de détails » vient peut-être de s'ouvrir
    requestAnimationFrame(() => formulaire.current?.querySelector<HTMLElement>(`#champ-${premiere}`)?.focus());
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (envoi || preparation) return;
    setEchec(null);
    const controle = convertir(saisie).erreurs;
    if (Object.keys(controle).length) return montrerErreurs(controle);

    const noms = new Map(photos.map((p) => [p.src, p.nom]));
    const aEnvoyer = photos.filter((p) => !p.nom);
    const total = aEnvoyer.length;
    let faites = 0;
    let refus: string | null = null;
    setEnvoi({ faites, total });
    // Trois photos à la fois
    await Promise.all(
      [0, 1, 2].map(async () => {
        for (let p = aEnvoyer.shift(); p && !refus; p = aEnvoyer.shift()) {
          try {
            noms.set(p.src, await envoyerPhoto(p.image!));
            setEnvoi({ faites: ++faites, total });
          } catch (erreur) {
            refus = (erreur as Error).message;
          }
        }
      }),
    );
    // Les photos arrivées ne repartent pas au prochain essai
    setPhotos((liste) => liste.map((p) => ({ ...p, nom: noms.get(p.src) })));

    if (!refus) {
      try {
        const r = await enregistrer(vehicule?.id ?? null, { ...saisie, photos: photos.map((p) => noms.get(p.src)!) });
        if ("id" in r) {
          setModifie(false);
          return router.push(`/admin?fait=${vehicule ? "modifie" : "ajoute"}&id=${r.id}`);
        }
        if ("erreurs" in r) montrerErreurs(r.erreurs);
        else refus = r.echec;
      } catch {
        refus = ECHEC_ENVOI;
      }
    }
    setEchec(refus);
    setEnvoi(null);
  }

  const commun = (c: keyof Saisie) => ({
    id: `champ-${c}`,
    name: c,
    value: saisie[c] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => changer({ [c]: e.target.value }),
    "aria-invalid": Boolean(erreurs[c]),
    "aria-describedby": erreurs[c] ? `champ-${c}-erreur` : undefined,
    className: "champ",
  });
  const voiture = saisie.genre === "Voiture";
  const nbErreurs = obligatoires.filter((c) => erreurs[c]).length;
  // En premier pour un ajout ; après les champs pour une modification, où l'on vient surtout changer le prix
  const blocPhotos = (
    <div className="min-w-0 lg:col-span-5">
      <Bloc titre="Photos">
        <Photos
          photos={photos}
          setPhotos={(p) => {
            setModifie(true);
            setPhotos(p);
          }}
          cadrage={saisie.cadrage}
          photoEntiere={saisie.photoEntiere}
          cadrer={changer}
          preparation={preparation}
          setPreparation={setPreparation}
        />
      </Bloc>
    </div>
  );
  return (
    <form ref={formulaire} noValidate onSubmit={envoyer} className="flex flex-1 flex-col">
      <fieldset disabled={envoi !== null} className="min-w-0 flex-1">
        <Container className="grid items-start gap-5 pt-14 pb-12 lg:grid-cols-12 lg:gap-8 lg:pt-24">
          {!vehicule && blocPhotos}
          <div className="grid min-w-0 gap-5 lg:col-span-7 lg:gap-8">
            <Bloc titre="Le véhicule">
              <div className="grid gap-5 sm:grid-cols-2">
                <Boutons id="genre" nom="Type" choix={genres} valeur={saisie.genre} changer={(genre) => changer({ genre })} />
                <Champ id="marque" nom="Marque" erreur={erreurs.marque}>
                  <input {...commun("marque")} autoCapitalize="words" placeholder="Ex. Peugeot" />
                </Champ>
                <Champ id="modele" nom="Modèle" erreur={erreurs.modele}>
                  <input {...commun("modele")} placeholder="Ex. 208 GTI" />
                </Champ>
                <Champ id="version" nom="Version" facultatif large>
                  <input {...commun("version")} placeholder="Ex. 1.6 THP 200 ch" />
                </Champ>
                <Champ id="annee" nom="Année" erreur={erreurs.annee}>
                  <input {...commun("annee")} inputMode="numeric" maxLength={4} placeholder="Ex. 2015" />
                </Champ>
                <Champ id="kilometrage" nom="Kilométrage" erreur={erreurs.kilometrage}>
                  <input {...commun("kilometrage")} inputMode="numeric" placeholder="Ex. 85 000" />
                </Champ>
                <Champ id="carburant" nom="Carburant" erreur={erreurs.carburant} large>
                  <select {...commun("carburant")}>
                    <option value="">Choisir</option>
                    {carburants.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Champ>
                {voiture ? (
                  <Boutons id="boite" nom="Boîte de vitesses" choix={boites} valeur={saisie.boite} erreur={erreurs.boite} changer={(boite) => changer({ boite })} />
                ) : (
                  <Champ id="cylindree" nom="Cylindrée" facultatif large>
                    <input {...commun("cylindree")} placeholder="Ex. 125 cm³" />
                  </Champ>
                )}
              </div>
            </Bloc>

            <Bloc titre="Prix et description">
              <Champ id="prix" nom="Prix en euros" erreur={erreurs.prix}>
                <input {...commun("prix")} inputMode="numeric" placeholder="Ex. 6 490" className="champ text-xl! font-bold" />
              </Champ>
              <Case cochee={saisie.aDebattre} changer={(aDebattre) => changer({ aDebattre })}>
                Prix à débattre
              </Case>
              <div className="mt-4">
                <Champ id="description" nom="Description" facultatif>
                  <textarea {...commun("description")} rows={6} placeholder="Quelques phrases : état, entretien, points forts…" />
                </Champ>
              </div>
            </Bloc>

            <details open={plus} onToggle={(e) => setPlus(e.currentTarget.open)} className="question bg-white">
              <summary className="px-5 sm:px-8">
                <span>
                  <span className="titre block text-2xl uppercase sm:text-3xl">Plus de détails</span>
                  <span className="mt-1 block text-gris">Facultatif : équipements, historique, lien Leboncoin…</span>
                </span>
                <Plus aria-hidden className="size-7 shrink-0 text-rouge" />
              </summary>
              <div className="grid gap-9 px-5 pb-7 sm:px-8">
                <div>
                  <h3 className="titre mb-4 text-xl">Fiche technique</h3>
                  <Lignes id="details" lignes={saisie.details} exemples={detailsProposes} changer={(details) => changer({ details })} />
                </div>
                <Champ id="equipements" nom="Équipements, un par ligne">
                  <textarea {...commun("equipements")} rows={6} placeholder={"Climatisation\nRégulateur de vitesse\nJantes alliage"} />
                </Champ>
                <div>
                  <h3 className="titre mb-4 text-xl">Historique</h3>
                  <Lignes id="historique" lignes={saisie.historique} exemples={historiquePropose} changer={(historique) => changer({ historique })} />
                  <div className="mt-4">
                    <Champ id="historiqueSource" nom="Source de l’historique">
                      <input {...commun("historiqueSource")} placeholder="Ex. Selon le rapport Autoviza." />
                    </Champ>
                  </div>
                </div>
                <div>
                  <Champ id="annonce" nom="Lien de l’annonce Leboncoin" erreur={erreurs.annonce}>
                    <input {...commun("annonce")} inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://www.leboncoin.fr/…" />
                  </Champ>
                  <Case cochee={saisie.surRendezVous} changer={(surRendezVous) => changer({ surRendezVous })}>
                    Visible sur rendez-vous seulement
                  </Case>
                </div>
              </div>
            </details>
          </div>
          {vehicule && blocPhotos}
        </Container>
      </fieldset>

      <div className="sur-noir sticky bottom-0 z-30 border-t border-white/12 bg-noir py-3 text-white">
        <Container className="flex flex-col gap-3 sm:flex-row-reverse sm:items-center sm:justify-between">
          <div role="status" className="empty:hidden sm:flex-1">
            {envoi && envoi.total > 0 && (
              <div className="px-2">
                <p className="font-semibold tabular-nums">{envoi.faites < envoi.total ? `Envoi des photos : ${envoi.faites} sur ${envoi.total}` : "Enregistrement de la fiche"}</p>
                <div className="jauge mt-2">
                  <span style={{ transform: `scaleX(${envoi.faites / envoi.total})` }} />
                </div>
              </div>
            )}
            {echec && <p className="border-l-4 border-rouge-vif pl-3 font-semibold">{echec}</p>}
            {nbErreurs > 0 && <p className="border-l-4 border-rouge-vif pl-3 font-semibold">{nbErreurs === 1 ? "Une information manque ou est à corriger." : `${nbErreurs} informations manquent ou sont à corriger.`}</p>}
          </div>
          <button type="submit" disabled={Boolean(envoi || preparation)} className={buttonClasses("rouge", `max-sm:w-full ${envoi || preparation ? "btn-envoi" : ""}`)}>
            {envoi ? "Ne fermez pas la page" : preparation ? "Préparation des photos" : vehicule ? "Enregistrer" : "Mettre en ligne"}
          </button>
        </Container>
      </div>
    </form>
  );
}
