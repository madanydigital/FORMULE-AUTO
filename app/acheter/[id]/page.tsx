import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Phone } from "lucide-react";
import { AppelFinal } from "@/components/marque/AppelFinal";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Galerie } from "@/components/vehicles/Galerie";
import { site } from "@/data/site";
import { formatPrice, telHref } from "@/lib/format";
import { photosVehicule } from "@/lib/photos";
import { caracteristiques, stock } from "@/lib/stock";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => stock.map(({ id }) => ({ id }));

const trouver = async (params: Props["params"]) => {
  const { id } = await params;
  return stock.find((v) => v.id === id);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await trouver(params);
  return v ? { title: `${v.marque} ${v.modele}`, description: v.description ?? `${v.marque} ${v.modele} d’occasion chez Formule Auto France, à Villefontaine.` } : {};
}

export default async function FichePage({ params }: Props) {
  const v = await trouver(params);
  if (!v) notFound();
  const nom = `${v.marque} ${v.modele}`;
  return (
    <>
      <section className="bg-fond">
        <Container className="pt-6 pb-20 lg:pt-10 lg:pb-28">
          <Link href="/acheter" className="inline-flex items-center gap-2 py-2 font-semibold transition-colors hover:text-rouge">
            <ArrowLeft aria-hidden className="size-5" />
            Tous les véhicules
          </Link>
          <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Galerie photos={photosVehicule(v.id)} nom={nom} cadrage={v.cadrage} />
            </div>
            <div className="lg:col-span-5">
              <h1 className="titre text-[2.1rem] sm:text-5xl">{nom}</h1>
              {v.version && <p className="mt-2 text-lg text-gris">{v.version}</p>}
              <p className={`titre mt-4 text-rouge tabular-nums ${v.prix === null ? "text-2xl" : "text-4xl"}`}>
                {v.prix === null ? "Prix à compléter" : formatPrice(v.prix)}
                {v.aDebattre && <span className="ml-3 text-xl">à débattre</span>}
              </p>
              {v.description && <p className="mt-5 text-lg">{v.description}</p>}
              <dl className="mt-7 border-b border-texte/20">
                {[...caracteristiques(v), ...(v.details ?? [])].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-6 border-t border-texte/20 py-3.5">
                    <dt className="text-gris">{label}</dt>
                    <dd className="text-right font-bold tabular-nums">{value ?? <span className="font-normal text-gris">À compléter</span>}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={telHref} icon={Phone}>
                  Appeler
                </ButtonLink>
                <ButtonLink href="/contact?type=acheter#formulaire" variant="noir">
                  Écrire
                </ButtonLink>
              </div>
              {v.annonce && (
                <a
                  href={v.annonce}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center justify-between gap-5 bg-white px-5 py-4 font-bold transition-colors hover:bg-ligne"
                >
                  Voir l’annonce
                  <Image src="/logo/leboncoin.webp" alt="Leboncoin" width={640} height={118} className="h-6 w-auto" />
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              )}
              <p className="mt-6 text-gris">
                {v.exemple
                  ? "Exemple pour la mise en page : ce véhicule n’est pas en vente."
                  : `${v.surRendezVous ? "Visible sur rendez-vous" : "Visible sur place"} : ${site.address.street}, ${site.address.postalCode} ${site.address.city}.`}
              </p>
            </div>
          </div>
          {(v.equipements || v.historique) && (
            <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12">
              {v.equipements && (
                <section aria-labelledby="equipements" className="lg:col-span-7">
                  <h2 id="equipements" className="titre text-2xl sm:text-3xl">
                    Équipements
                  </h2>
                  <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                    {v.equipements.map((e) => (
                      <li key={e} className="flex items-start gap-3 border-t border-texte/20 py-3">
                        <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-rouge" />
                        {e}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {v.historique && (
                <section aria-labelledby="historique" className="lg:col-span-5">
                  <h2 id="historique" className="titre text-2xl sm:text-3xl">
                    Historique
                  </h2>
                  <dl className="mt-5">
                    {v.historique.lignes.map(([label, value]) => (
                      <div key={label} className="border-t border-texte/20 py-3">
                        <dt className="text-gris">{label}</dt>
                        <dd className="font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {v.historique.source && <p className="mt-2 text-gris">{v.historique.source}</p>}
                </section>
              )}
            </div>
          )}
        </Container>
      </section>
      <AppelFinal dessus="bg-fond" />
    </>
  );
}
