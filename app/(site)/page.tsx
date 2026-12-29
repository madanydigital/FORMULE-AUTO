import { MapPin, Phone } from "lucide-react";
import { Bande } from "@/components/accueil/Bande";
import { Hero } from "@/components/accueil/Hero";
import { Ouverture } from "@/components/accueil/Ouverture";
import { AppelFinal } from "@/components/marque/AppelFinal";
import { Mascotte } from "@/components/marque/Mascotte";
import { Bord, Monogramme } from "@/components/marque/Marque";
import { Photo } from "@/components/marque/Photo";
import { Rachat } from "@/components/marque/Rachat";
import { Titre } from "@/components/marque/Titre";
import { ButtonLink } from "@/components/ui/Button";
import { Carte } from "@/components/ui/Carte";
import { Container } from "@/components/ui/Container";
import { EtatOuverture } from "@/components/ui/EtatOuverture";
import { Horaires } from "@/components/ui/Horaires";
import { StockVide } from "@/components/vehicles/StockVide";
import { ALaUne } from "@/components/vehicles/ALaUne";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { site } from "@/data/site";
import { directionsUrl, telHref } from "@/lib/format";
import { photo } from "@/lib/photos";
import { lireStock } from "@/lib/stock";

const etapes = [
  { titre: "Nous contacter", texte: "Par téléphone ou avec le formulaire, nous vous recontacterons." },
  {
    titre: "Présenter le véhicule",
    texte: "Marque, modèle et version, année et kilométrage, carburant et boîte de vitesses ou cylindrée, état.",
  },
  { titre: "Convenir de la suite", texte: "Nous voyons ensemble comment continuer." },
];

export default async function HomePage() {
  const stock = await lireStock();
  const [une, ...suite] = stock.slice(0, 4);
  return (
    <>
      <Ouverture />
      <Hero />
      <Bande />

      {/* Véhicules */}
      <section aria-labelledby="stock" className="relative bg-fond">
        <Bord className="bg-noir" />
        <Container className="pt-20 pb-20 lg:pt-36 lg:pb-32">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Titre id="stock">Nos véhicules</Titre>
            {une && (
              <ButtonLink href="/acheter" variant="noir" className="self-start">
                {stock.length > 1 ? `Voir les ${stock.length} véhicules` : "Voir le véhicule"}
              </ButtonLink>
            )}
          </div>
          <div className="mt-10 lg:mt-14">
            {une ? (
              <>
                <ALaUne vehicle={une} />
                <ul className="mt-6 grid gap-6 md:grid-cols-3 lg:mt-8 lg:gap-8">
                  {suite.map((v) => (
                    <li key={v.id} data-vu className="monte">
                      <VehicleCard vehicle={v} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <StockVide />
            )}
          </div>
        </Container>
      </section>

      {/* Vendre */}
      <section aria-labelledby="vendre" className="sur-noir relative bg-noir text-white">
        <Bord className="bg-fond" ou="38%" />
        <Container className="grid gap-12 pt-20 pb-20 lg:grid-cols-12 lg:items-center lg:gap-16 lg:pt-36 lg:pb-32">
          <div data-vu className="decoupe lg:col-span-5">
            <div>
              <div className="cadre relative aspect-[4/3] overflow-hidden lg:aspect-[4/5]">
                <Photo
                  src={photo("vendre")}
                  alt="Véhicule présenté chez Formule Auto France"
                  sizes="(min-width: 1024px) 1100px, 100vw"
                  position="object-[32%_50%]"
                  parallaxe
                />
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Titre id="vendre">Vendre votre véhicule</Titre>
            <p data-vu className="monte mt-5 max-w-xl text-lg text-white/80">
              Nous rachetons les voitures, les motos et les scooters d’occasion. Parlez-nous du vôtre.
            </p>
            <Rachat className="mt-6" />
            <ol className="mt-9">
              {etapes.map((e, i) => (
                <li key={e.titre} data-vu className="monte grid grid-cols-[3.5rem_1fr] items-baseline border-t border-white/18 py-6 sm:grid-cols-[5.5rem_1fr]">
                  <span aria-hidden className="titre text-4xl text-rouge-vif sm:text-5xl">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="titre text-xl sm:text-2xl">{e.titre}</h3>
                    <p className="mt-2 max-w-lg text-white/75">{e.texte}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div data-vu className="monte mt-4 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/vendre">Remplir le formulaire</ButtonLink>
              <ButtonLink href={telHref} variant="voile" icon={Phone}>
                Appeler
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Venez nous voir */}
      <section aria-labelledby="visite" className="relative bg-white">
        <Bord className="bg-noir" ou="70%" />
        <Container className="pt-20 pb-20 lg:pt-36 lg:pb-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-5">
              <Titre id="visite">Venez nous voir</Titre>
              <div data-vu className="monte mt-8">
                <address className="text-xl font-bold not-italic">
                  {site.address.street}
                  <br />
                  {site.address.postalCode} {site.address.city}
                </address>
                <p className="mt-1.5 text-gris">Véhicules visibles sur place</p>
              </div>
              <div data-vu className="monte mt-7">
                <EtatOuverture className="mb-1" />
                <Horaires />
              </div>
              <div data-vu className="monte mt-7">
                <ButtonLink href={directionsUrl} variant="noir" icon={MapPin}>
                  Itinéraire
                </ButtonLink>
              </div>
            </div>
            {/* La mascotte tient la place tant que public/photos/lieu n'existe pas */}
            <div data-vu className="decoupe lg:col-span-7">
              <div>
                <div className="cadre relative aspect-[3/2] overflow-hidden">
                  {photo("lieu") ? (
                    <Photo
                      src={photo("lieu")}
                      alt={`Formule Auto France, ${site.address.street} à ${site.address.city}`}
                      sizes="(min-width: 1024px) 700px, 100vw"
                      parallaxe
                    />
                  ) : (
                    <div className="absolute inset-0 bg-carbone text-white/15">
                      <Monogramme className="absolute top-1/2 left-1/2 w-[125%] max-w-none -translate-x-1/2 -translate-y-1/2" />
                      <Mascotte pose="bonjour" className="absolute bottom-0 left-1/2 h-[92%] -translate-x-1/2" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div data-vu className="monte mt-12 lg:mt-20">
            <Carte className="h-80" ouverte="h-[26rem] lg:h-[32rem]" />
          </div>
        </Container>
      </section>

      <AppelFinal />
    </>
  );
}
