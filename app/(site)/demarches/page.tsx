import type { Metadata } from "next";
import { TriangleAlert } from "lucide-react";
import { Onglets } from "@/components/ui/Onglets";
import { ACompleter } from "@/components/marque/ACompleter";
import { AppelFinal } from "@/components/marque/AppelFinal";
import { CarteDocument } from "@/components/marque/CarteDocument";
import { EnTetePage } from "@/components/marque/EnTetePage";
import { LienOfficiel } from "@/components/marque/LienOfficiel";
import { Bord } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";
import { Titre } from "@/components/marque/Titre";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { type EtapeDemarche, fiches, jAchete, jeVends, verifieLe } from "@/data/demarches";
import { documents } from "@/data/documents";

export const metadata: Metadata = {
  title: "Démarches pour vendre ou acheter un véhicule",
  description: "Les étapes pour vendre ou acheter un véhicule d’occasion : non-gage, certificat de cession, carte grise. Liens vers les sites officiels.",
};

const sources = [
  { href: fiches.vendre, label: "Vendre ou donner son véhicule" },
  { href: fiches.acheter, label: "Immatriculer un véhicule d’occasion" },
  { href: fiches.assurance, label: "Assurance auto obligatoire" },
  { href: fiches.delai, label: "Délai pour recevoir la carte grise" },
  { href: fiches.professionnel, label: "Démarches faites par un professionnel" },
];

function Etapes({ etapes, children }: { etapes: EtapeDemarche[]; children?: React.ReactNode }) {
  return (
    <div className="bg-white p-5 sm:p-10 lg:p-12">
      <ol>
        {etapes.map((e, i) => (
          <li key={e.titre} className="grid grid-cols-[3rem_1fr] border-b border-ligne py-6 first:pt-0 last:border-0 last:pb-0 sm:grid-cols-[6rem_1fr] sm:py-8">
            <span aria-hidden className="titre text-4xl text-rouge sm:text-6xl">
              {i + 1}
            </span>
            <div className="max-w-2xl">
              <h3 className="titre text-xl sm:text-2xl">{e.titre}</h3>
              <p className="mt-2 sm:text-lg">{e.texte}</p>
              {e.liste && (
                <ul className="mt-3 grid gap-2">
                  {e.liste.map((l) => (
                    <li key={l} className="flex gap-3">
                      <span aria-hidden className="mt-[0.45em] h-3 w-1.5 shrink-0 -skew-x-[31.5deg] bg-rouge" />
                      {l}
                    </li>
                  ))}
                </ul>
              )}
              {e.lien && (
                <p className="mt-3">
                  <LienOfficiel href={e.lien.href}>{e.lien.label}</LienOfficiel>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {children}
    </div>
  );
}

export default function DemarchesPage() {
  return (
    <>
      <EnTetePage
        titre="Démarches"
        intro="Vendre ou acheter un véhicule d’occasion : les papiers à préparer, étape par étape."
        mascotte={<Mascotte enTete pose="pneu" className="entre absolute right-5 bottom-0 h-28 sm:right-8 sm:h-56 lg:right-16 lg:h-[84%]" />}
      >
        <div className="flex flex-col items-start gap-3 lg:flex-row">
          <ButtonLink href="#etapes">Voir les étapes</ButtonLink>
          <ButtonLink href="#documents" variant="voile">
            Les formulaires
          </ButtonLink>
        </div>
      </EnTetePage>

      {/* Étapes */}
      <section id="etapes" aria-labelledby="etapes-titre" className="relative bg-fond">
        <Bord className="bg-noir" ou="40%" />
        <Container className="pt-20 pb-20 lg:pt-32 lg:pb-28">
          <Titre id="etapes-titre">Les étapes</Titre>
          <div className="mt-9 lg:mt-12">
            <Onglets
              label="Votre situation"
              onglets={[
                {
                  id: "vends",
                  label: "Je vends",
                  contenu: (
                    <Etapes etapes={jeVends}>
                      <div className="mt-8 bg-fond p-5 sm:p-6">
                        <p className="font-bold">Et le contrôle technique ?</p>
                        <p className="mt-1">
                          Si vous vendez à un particulier une voiture de plus de 4 ans, il doit dater de moins de 6 mois. Il n’est pas exigé pour une vente à un
                          professionnel de l’automobile.
                        </p>
                        <p className="mt-2">
                          <LienOfficiel href={fiches.sansControle}>Les cas particuliers</LienOfficiel>
                        </p>
                      </div>
                    </Etapes>
                  ),
                },
                {
                  id: "achete",
                  label: "J’achète",
                  contenu: (
                    <Etapes etapes={jAchete}>
                      <ACompleter>
                        Formule Auto France a-t-elle l’habilitation du ministère de l’Intérieur pour les cartes grises ? Tant que ce n’est pas confirmé, le site ne
                        propose pas ce service.
                      </ACompleter>
                    </Etapes>
                  ),
                },
              ]}
            />
          </div>

          <div data-vu className="monte sur-noir relative mt-10 flex flex-col gap-5 overflow-hidden bg-noir p-6 text-white sm:flex-row sm:items-start sm:p-10">
            <TriangleAlert aria-hidden className="size-10 shrink-0 text-rouge-vif" />
            <div className="max-w-4xl">
              <h2 className="titre text-xl sm:text-2xl">Attention aux sites payants</h2>
              <p className="mt-2 text-lg text-white/85">
                Le non-gage et les formulaires sont gratuits sur les sites officiels. Leur adresse se termine par <strong className="whitespace-nowrap text-white">.gouv.fr</strong>.
              </p>
              <p className="mt-2 text-white/70">La carte grise, elle, est payante : son prix dépend du véhicule et de votre région.</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Documents */}
      <section id="documents" aria-labelledby="documents-titre" className="relative bg-white">
        <Bord className="bg-fond" ou="70%" />
        <Container className="pt-20 pb-20 lg:pt-32 lg:pb-28">
          <Titre id="documents-titre">Les formulaires</Titre>
          <ul className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-6">
            {documents
              .filter((d) => d.reference.startsWith("Cerfa"))
              .map((d) => (
                <li key={d.url} data-vu className="monte">
                  <CarteDocument document={d} />
                </li>
              ))}
          </ul>

          <div className="mt-14 border-t border-texte/20 pt-7 text-gris">
            <h2 className="font-bold text-texte">Sources</h2>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem]">
              {sources.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block py-1 underline underline-offset-4 hover:text-texte">
                    {s.label}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 max-w-3xl text-[0.95rem]">
              Informations vérifiées le {verifieLe} sur service-public.gouv.fr. Les règles peuvent changer : en cas de doute, suivez la fiche officielle.
            </p>
          </div>
        </Container>
      </section>
      <AppelFinal mascotte={false} />
    </>
  );
}
