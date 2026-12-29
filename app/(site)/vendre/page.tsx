import type { Metadata } from "next";
import Link from "next/link";
import { CarFront, Check, ClipboardCheck, Phone, Plus, UserRound } from "lucide-react";
import { Suspense } from "react";
import { ACompleter } from "@/components/marque/ACompleter";
import { AppelFinal } from "@/components/marque/AppelFinal";
import { EnTetePage } from "@/components/marque/EnTetePage";
import { LienOfficiel } from "@/components/marque/LienOfficiel";
import { Bord } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";
import { Rachat } from "@/components/marque/Rachat";
import { Titre } from "@/components/marque/Titre";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EtatOuverture } from "@/components/ui/EtatOuverture";
import { FormulaireVendre, FormulaireVendreDepuisAdresse } from "@/components/vendre/FormulaireVendre";
import { fiches, verifieLe } from "@/data/demarches";
import { site } from "@/data/site";
import { formulaireActif } from "@/lib/envoi";
import { telHref } from "@/lib/format";

export const metadata: Metadata = {
  title: "Vendre votre voiture, moto ou scooter",
  description: "Rachat de voitures, motos et scooters d’occasion par Formule Auto France, à Villefontaine. Présentez votre véhicule en ligne ou par téléphone.",
};

const raisons = [
  { Icone: CarFront, titre: "Pas d’achat obligatoire", texte: "Vous pouvez nous vendre votre véhicule sans en acheter un chez nous." },
  { Icone: ClipboardCheck, titre: "Contrôle technique non exigé", texte: "La règle ne l’impose pas quand vous vendez à un professionnel de l’automobile." },
  { Icone: UserRound, titre: "Un seul interlocuteur", texte: "Vous avez affaire à une seule personne, sur place à Villefontaine." },
];

const etapes = [
  { titre: "Vous présentez le véhicule", texte: "Avec le formulaire ou par téléphone." },
  { titre: "Nous le voyons ensemble", texte: `Sur place, au ${site.address.street}.` },
  { titre: "Nous vous faisons une proposition", texte: "Elle tient compte du véhicule et de son état." },
  { titre: "Vous décidez", texte: "Vous êtes libre d’accepter ou de refuser." },
];

const papiers: { nom: string; detail: React.ReactNode }[] = [
  { nom: "Carte grise à votre nom", detail: "Avec votre adresse actuelle. S’il y a plusieurs titulaires, tous doivent signer la vente." },
  { nom: "Pièce d’identité", detail: "La vôtre, et celle des autres titulaires s’il y en a." },
  {
    nom: "Certificat de non-gage de moins de 15 jours",
    detail: (
      <>
        Gratuit sur HistoVec, le site de l’État. <LienOfficiel href={fiches.nonGage}>L’obtenir</LienOfficiel>
      </>
    ),
  },
  { nom: "Carnet d’entretien et factures", detail: "Pas obligatoires, mais utiles pour montrer le suivi." },
  { nom: "Double des clés", detail: "Si vous l’avez encore." },
];

const questions: { q: string; r: React.ReactNode }[] = [
  { q: "Faut-il acheter un véhicule chez vous ?", r: <p>Non. Vous pouvez nous vendre le vôtre sans en acheter un autre.</p> },
  { q: "Rachetez-vous les motos et les scooters ?", r: <p>Oui. Choisissez « Moto » ou « Scooter » au début du formulaire, ou appelez-nous.</p> },
  {
    q: "Faut-il un contrôle technique ?",
    r: (
      <>
        <p>
          Il n’est pas exigé pour une vente à un professionnel de l’automobile. Il l’est entre particuliers, pour une voiture de plus de 4 ans. Un contrôle récent reste utile, si vous l’avez.
        </p>
        <LienOfficiel href={fiches.sansControle}>La fiche officielle</LienOfficiel>
      </>
    ),
  },
  {
    q: "Ma voiture a un crédit en cours ?",
    r: (
      <>
        <p>
          Dites-le-nous dès le début. Si le crédit a entraîné un gage sur la voiture, il faut en général le rembourser et faire lever le gage avant de vendre. Votre organisme de
          crédit peut vous le confirmer.
        </p>
        <LienOfficiel href={fiches.gage}>Faire lever un gage</LienOfficiel>
        <ACompleter>Formule Auto étudie-t-elle un véhicule avec un crédit en cours ? Si oui, comment le solde est-il réglé ?</ACompleter>
      </>
    ),
  },
  {
    q: "Ma voiture est en leasing ?",
    r: (
      <>
        <p>
          Elle appartient à l’organisme de location : vous ne pouvez pas la vendre vous-même. Contactez-le d’abord pour connaître vos possibilités, comme l’option d’achat si votre
          contrat la prévoit.
        </p>
        <LienOfficiel href={fiches.location}>Location avec option d’achat ou longue durée</LienOfficiel>
      </>
    ),
  },
  {
    q: "Ma voiture ne roule plus ?",
    r: (
      <>
        <p>Une voiture qui n’est plus en état de rouler ne peut être vendue qu’à un professionnel de l’automobile. Appelez-nous avant de la déplacer.</p>
        <LienOfficiel href={fiches.nonRoulant}>La fiche officielle</LienOfficiel>
        <ACompleter>Formule Auto achète-t-elle les voitures qui ne roulent plus ? Quels véhicules sont acceptés ou refusés (âge, kilométrage, type) ?</ACompleter>
      </>
    ),
  },
  {
    q: "Combien de temps ça prend ?",
    r: (
      <>
        <p>Cela dépend du véhicule et de ses papiers. Appelez-nous pour en parler. Préparer les documents à l’avance évite d’avoir à revenir.</p>
        <ACompleter>Quel délai entre la visite et la proposition ? Comment et quand le vendeur est-il payé ?</ACompleter>
      </>
    ),
  },
];

export default function VendrePage() {
  const actif = formulaireActif();
  return (
    <>
      <EnTetePage
        titre={["Vendez-nous", "votre véhicule"]}
        intro="Voiture, moto ou scooter : présentez-le en quelques minutes, puis venez nous le montrer."
        mascotte={<Mascotte enTete pose="pouce" className="entre absolute right-5 bottom-0 h-28 sm:right-8 sm:h-56 lg:right-16 lg:h-[88%]" />}
      >
        <div className="flex flex-col items-start gap-3 lg:flex-row">
          <ButtonLink href="#formulaire">Présenter mon véhicule</ButtonLink>
          <ButtonLink href={telHref} variant="voile" icon={Phone}>
            Appeler
          </ButtonLink>
        </div>
        <Rachat className="mt-7 sm:max-lg:max-w-[25rem]" />
      </EnTetePage>

      {/* Formulaire */}
      <section aria-labelledby="presenter" className="relative bg-fond">
        <Bord className="bg-noir" ou="40%" />
        <Container className="grid gap-10 pt-20 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-32 lg:pb-28">
          <div className="lg:col-span-4">
            <Titre id="presenter">Votre véhicule</Titre>
            <p className="mt-5 text-lg text-gris">Trois petites étapes. Ce que vous ne savez pas, nous le verrons ensemble.</p>
            <div data-vu className="monte mt-8 border-t border-texte/20 pt-6">
              <p className="text-gris">Vous préférez en parler ?</p>
              <a href={telHref} className="titre mt-1 inline-block py-1 text-3xl whitespace-nowrap tabular-nums transition-colors hover:text-rouge">
                {site.phone.display}
              </a>
              <EtatOuverture className="mt-1" />
            </div>
          </div>
          <div className="lg:col-span-8">
            <div id="formulaire" className="relative overflow-hidden bg-white p-5 pt-10 sm:p-10 lg:p-12">
              <span aria-hidden className="absolute top-0 -left-6 h-2.5 w-40 -skew-x-[31.5deg] bg-rouge" />
              <Suspense fallback={<FormulaireVendre actif={actif} />}>
                <FormulaireVendreDepuisAdresse actif={actif} />
              </Suspense>
            </div>
          </div>
        </Container>
      </section>

      {/* Trois arguments */}
      <section aria-labelledby="raisons" className="sur-noir relative bg-noir text-white">
        <Bord className="bg-fond" ou="62%" />
        <Container className="pt-20 pb-20 lg:pt-32 lg:pb-28">
          <Titre id="raisons">Ce qu’il faut savoir</Titre>
          <ul className="mt-10 grid gap-x-10 lg:mt-14 lg:grid-cols-3">
            {raisons.map(({ Icone, titre, texte }) => (
              <li key={titre} data-vu className="monte flex gap-5 border-t border-white/18 py-7 lg:flex-col">
                <Icone aria-hidden className="size-9 shrink-0 text-rouge-vif" strokeWidth={1.75} />
                <div>
                  <h3 className="titre text-xl sm:text-2xl">{titre}</h3>
                  <p className="mt-2 text-white/75 sm:text-lg">{texte}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Déroulement */}
      <section aria-labelledby="deroulement" className="relative bg-white">
        <Bord className="bg-noir" ou="38%" />
        <Container className="pt-20 pb-20 lg:pt-32 lg:pb-28">
          <Titre id="deroulement">{"Comment ça se passe"}</Titre>
          <ol className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
            {etapes.map((e, i) => (
              <li key={e.titre} data-vu className="monte grid grid-cols-[3.5rem_1fr] border-t border-texte/20 py-6 lg:block lg:pt-7">
                <span aria-hidden className="titre block text-4xl text-rouge lg:text-6xl">
                  {i + 1}
                </span>
                <div className="lg:mt-5">
                  <h3 className="titre text-xl">{e.titre}</h3>
                  <p className="mt-2 text-gris">{e.texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Papiers */}
      <section aria-labelledby="papiers" className="relative bg-fond">
        <Bord className="bg-white" ou="66%" />
        <Container className="grid gap-10 pt-20 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-32 lg:pb-28">
          <div className="lg:col-span-5">
            <Titre id="papiers">{"Les papiers à préparer"}</Titre>
            <p className="mt-5 max-w-md text-lg text-gris">Cochez au fur et à mesure. La liste ne quitte pas votre écran.</p>
            <ButtonLink href="/demarches" variant="noir" className="mt-7">
              Voir les démarches
            </ButtonLink>
          </div>
          <ul className="grid gap-2 lg:col-span-7">
            {papiers.map((p, i) => (
              <li key={p.nom} data-vu className="monte relative flex gap-4 bg-white p-5 sm:p-6">
                <input type="checkbox" id={`papier-${i}`} className="peer coche" />
                <Check aria-hidden className="pointer-events-none absolute top-5 left-5 size-7 scale-0 p-1 text-white transition-transform duration-200 peer-checked:scale-100 sm:top-6 sm:left-6" strokeWidth={3.5} />
                <div className="transition-opacity duration-200 peer-checked:opacity-60">
                  <label htmlFor={`papier-${i}`} className="block cursor-pointer text-lg leading-7 font-bold">
                    {p.nom}
                  </label>
                  <p className="mt-0.5 text-gris">{p.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Questions */}
      <section aria-labelledby="questions" className="relative bg-white">
        <Bord className="bg-fond" ou="40%" />
        <Container className="grid gap-8 pt-20 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-32 lg:pb-28">
          <div className="lg:col-span-4">
            <Titre id="questions">Vos questions</Titre>
          </div>
          <div className="lg:col-span-8">
            {questions.map(({ q, r }) => (
              <details key={q} className="question border-t border-texte/20 last:border-b">
                <summary>
                  <h3 className="titre text-lg sm:text-xl">{q}</h3>
                  <Plus aria-hidden className="size-7 shrink-0 text-rouge" />
                </summary>
                <div className="max-w-2xl pb-6 text-lg [&>a]:mt-2 [&>a]:text-base">{r}</div>
              </details>
            ))}
            <p className="mt-6 text-[0.95rem] text-gris">
              Règles vérifiées le {verifieLe} sur service-public.gouv.fr. Toutes les étapes sont sur la page{" "}
              <Link href="/demarches" className="underline underline-offset-4 hover:text-texte">
                Démarches
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>
      <AppelFinal mascotte={false} />
    </>
  );
}
