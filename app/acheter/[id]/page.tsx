import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { AppelFinal } from "@/components/marque/AppelFinal";
import { Photo } from "@/components/marque/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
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
  return v ? { title: `${v.marque} ${v.modele}`, description: `${v.marque} ${v.modele} d’occasion chez Formule Auto France, à Villefontaine.` } : {};
}

export default async function FichePage({ params }: Props) {
  const v = await trouver(params);
  if (!v) notFound();
  const nom = `${v.marque} ${v.modele}`;
  const [premiere = null, ...autres] = photosVehicule(v.id);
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
              <div className="relative aspect-[3/2] overflow-hidden">
                <Photo src={premiere} alt={nom} sizes="(min-width: 1024px) 720px, 100vw" eager />
              </div>
              {autres.length > 0 && (
                <ul className="mt-4 grid grid-cols-2 gap-4">
                  {autres.map((src, i) => (
                    <li key={src} className="relative aspect-[3/2] overflow-hidden">
                      <Photo src={src} alt={`${nom}, photo ${i + 2}`} sizes="(min-width: 1024px) 360px, 50vw" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="lg:col-span-5">
              <h1 className="titre text-[2.1rem] sm:text-5xl">{nom}</h1>
              {v.version && <p className="mt-2 text-lg text-gris">{v.version}</p>}
              <p className={`titre mt-4 text-rouge tabular-nums ${v.prix === null ? "text-2xl" : "text-4xl"}`}>
                {v.prix === null ? "Prix à compléter" : formatPrice(v.prix)}
              </p>
              <dl className="mt-7 border-b border-texte/20">
                {caracteristiques(v).map(([label, value]) => (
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
              <p className="mt-6 text-gris">
                {v.exemple
                  ? "Exemple pour la mise en page : ce véhicule n’est pas en vente."
                  : `Visible sur place : ${site.address.street}, ${site.address.postalCode} ${site.address.city}.`}
              </p>
            </div>
          </div>
        </Container>
      </section>
      <AppelFinal dessus="bg-fond" />
    </>
  );
}
