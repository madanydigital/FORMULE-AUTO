import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { Formulaire, FormulaireDepuisAdresse } from "@/components/contact/Formulaire";
import { EnTetePage } from "@/components/marque/EnTetePage";
import { Bord } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";
import { Titre } from "@/components/marque/Titre";
import { ButtonLink } from "@/components/ui/Button";
import { Carte } from "@/components/ui/Carte";
import { Container } from "@/components/ui/Container";
import { EtatOuverture } from "@/components/ui/EtatOuverture";
import { Horaires } from "@/components/ui/Horaires";
import { documents } from "@/data/documents";
import { site } from "@/data/site";
import { formulaireActif } from "@/lib/envoi";
import { directionsUrl, mailHref, telHref } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact et accès",
  description: "Contactez Formule Auto France à Villefontaine : téléphone, mail, adresse, horaires, formulaire et documents officiels de carte grise.",
};

const reseaux = [
  {
    nom: "Instagram",
    compte: "@formuleauto38",
    url: site.social.instagram,
    icone: (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5.5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" />
      </g>
    ),
  },
  {
    nom: "TikTok",
    compte: "@formuleauto38",
    url: site.social.tiktok,
    icone: (
      <path
        fill="currentColor"
        d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"
      />
    ),
  },
];

function Coordonnee({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div data-vu className="monte border-t border-texte/20 py-6">
      <h3 className="mb-2 text-gris">{titre}</h3>
      {children}
    </div>
  );
}

export default function ContactPage() {
  const actif = formulaireActif();
  return (
    <>
      <EnTetePage
        titre="Contact"
        intro="Un véhicule à acheter, à vendre, ou une question ? Appelez-nous ou écrivez-nous."
        mascotte={<Mascotte pose="bonjour" className="entre absolute right-8 bottom-0 h-64 max-md:hidden lg:right-16 lg:h-[88%]" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={telHref} icon={Phone}>
            Appeler
          </ButtonLink>
          <ButtonLink href="#formulaire" variant="voile">
            Écrire une demande
          </ButtonLink>
        </div>
        <EtatOuverture className="mt-6" />
      </EnTetePage>

      {/* Coordonnées et formulaire */}
      <section aria-label="Coordonnées et formulaire" className="relative bg-fond">
        <Bord className="bg-noir" ou="40%" />
        <Container className="grid gap-14 pt-20 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-32 lg:pb-28">
          <div className="lg:col-span-5">
            <Titre>Coordonnées</Titre>
            <div className="mt-9">
              <Coordonnee titre="Téléphone">
                <a href={telHref} className="titre inline-block py-1 text-3xl whitespace-nowrap tabular-nums transition-colors hover:text-rouge sm:text-4xl">
                  {site.phone.display}
                </a>
              </Coordonnee>
              <Coordonnee titre="Mail">
                <a
                  href={mailHref}
                  className="inline-block py-1 text-xl font-bold underline decoration-rouge decoration-2 underline-offset-6 transition-colors hover:text-rouge"
                >
                  {site.email}
                </a>
              </Coordonnee>
              <Coordonnee titre="Adresse">
                <address className="text-xl font-bold not-italic">
                  {site.address.street}
                  <br />
                  {site.address.postalCode} {site.address.city}
                </address>
                <p className="mt-1 text-gris">Véhicules visibles sur place</p>
                <ButtonLink href={directionsUrl} variant="noir" icon={MapPin} className="mt-4">
                  Itinéraire
                </ButtonLink>
              </Coordonnee>
              <Coordonnee titre="Horaires">
                <EtatOuverture className="text-lg" />
                <Horaires />
              </Coordonnee>
            </div>
          </div>

          <div id="formulaire" className="lg:col-span-7">
            <div data-vu className="monte relative overflow-hidden bg-white lg:sticky lg:top-[calc(var(--entete)+2rem)] p-5 pt-9 sm:p-10 lg:p-12">
              {/* Languette rouge coupée à l'angle du F */}
              <span aria-hidden className="absolute top-0 -left-6 h-2.5 w-40 -skew-x-[31.5deg] bg-rouge" />
              <h2 className="titre mb-7 text-[1.7rem] uppercase sm:text-4xl">Votre demande</h2>
              <Suspense fallback={<Formulaire actif={actif} />}>
                <FormulaireDepuisAdresse actif={actif} />
              </Suspense>
            </div>
          </div>
        </Container>
      </section>

      {/* Carte */}
      <section aria-labelledby="plan" className="relative bg-white">
        <Bord className="bg-fond" ou="70%" />
        <Container className="pt-20 lg:pt-32">
          <Titre id="plan">Nous trouver</Titre>
        </Container>
        <div data-vu className="monte mt-10 lg:mt-14">
          <Carte large className="h-96 lg:h-[30rem]" ouverte="h-[30rem] lg:h-[38rem]" />
        </div>
      </section>

      {/* Documents */}
      <section id="documents" aria-labelledby="documents-titre" className="bg-white">
        <Container className="py-20 lg:py-28">
          <Titre id="documents-titre">Documents de carte grise</Titre>
          <p data-vu className="monte mt-5 max-w-xl text-lg text-gris">
            Les liens ouvrent les sites officiels de l’administration, où les formulaires se téléchargent gratuitement.
          </p>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:gap-6">
            {documents.map((d) => (
              <li key={d.url} data-vu className="monte">
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="carte group relative flex h-full gap-5 overflow-hidden bg-fond p-6 sm:p-8">
                  <span
                    aria-hidden
                    className="absolute inset-y-0 -left-[60%] w-1/2 origin-bottom-left -skew-x-[31.5deg] bg-ligne transition-transform duration-500 ease-coupe group-hover:translate-x-[500%] group-hover:duration-700"
                  />
                  <span className="relative min-w-0 flex-1">
                    <span className="block font-bold text-rouge">{d.reference}</span>
                    <span className="titre mt-1.5 block text-xl sm:text-2xl">{d.title}</span>
                    <span className="mt-2 block text-gris">{d.detail}</span>
                    <span className="mt-4 block text-[0.95rem] break-words">{d.source}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="relative size-7 shrink-0 transition-transform duration-300 ease-pose group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Réseaux */}
      <section aria-labelledby="reseaux" className="sur-noir relative isolate overflow-hidden bg-noir text-white">
        <Bord className="bg-white" ou="55%" />
        <Container className="grid items-center gap-10 pt-20 pb-16 lg:grid-cols-12 lg:pt-32 lg:pb-24">
          <div className="lg:col-span-5">
            <Titre id="reseaux">Suivez-nous</Titre>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {reseaux.map((r) => (
              <li key={r.nom} data-vu className="monte">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-5 bg-carbone p-6 transition-colors duration-300 hover:bg-rouge"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-9 shrink-0">
                    {r.icone}
                  </svg>
                  <span className="min-w-0">
                    <span className="titre block text-xl">{r.nom}</span>
                    <span className="block text-white/80">{r.compte}</span>
                  </span>
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
