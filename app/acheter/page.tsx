import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { AppelFinal } from "@/components/marque/AppelFinal";
import { BoutonLeboncoin } from "@/components/marque/BoutonLeboncoin";
import { EnTetePage } from "@/components/marque/EnTetePage";
import { Bord } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";
import { Titre } from "@/components/marque/Titre";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StockFiltre } from "@/components/vehicles/StockFiltre";
import { StockVide } from "@/components/vehicles/StockVide";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { telHref } from "@/lib/format";
import { stock } from "@/lib/stock";

export const metadata: Metadata = {
  title: "Acheter un véhicule d’occasion",
  description: "Véhicules d’occasion à vendre chez Formule Auto France, visibles sur place à Villefontaine.",
};

export default function AcheterPage() {
  return (
    <>
      <EnTetePage
        titre="Acheter"
        intro="Nos véhicules d’occasion sont visibles sur place."
        mascotte={<Mascotte enTete pose="cles" className="entre absolute right-5 bottom-0 h-28 sm:right-8 sm:h-56 lg:right-16 lg:h-[88%]" />}
      >
        <div className="flex flex-col items-start gap-3 max-sm:flex-col-reverse sm:max-lg:max-w-[25rem] lg:flex-row">
          <ButtonLink href={telHref} icon={Phone}>
            Appeler
          </ButtonLink>
          <BoutonLeboncoin />
        </div>
      </EnTetePage>
      <section aria-labelledby="stock" className="relative bg-fond">
        <Bord className="bg-noir" ou="40%" />
        <Container className="pt-20 pb-20 lg:pt-32 lg:pb-28">
          <Titre id="stock">Nos véhicules</Titre>
          {stock.some((v) => v.exemple) && (
            <p className="mt-5 max-w-xl text-lg text-gris">Exemples pour la mise en page : ces véhicules ne sont pas en vente.</p>
          )}
          <div className="mt-10 lg:mt-14">
            {stock.length > 0 ? (
              <StockFiltre
                vehicules={stock.map((v) => ({
                  donnees: { id: v.id, annee: v.annee, kilometrage: v.kilometrage, carburant: v.carburant, boite: v.boite, prix: v.prix, cylindree: v.cylindree },
                  carte: <VehicleCard vehicle={v} />,
                }))}
              />
            ) : (
              <StockVide />
            )}
          </div>
        </Container>
      </section>
      <AppelFinal dessus="bg-fond" />
    </>
  );
}
