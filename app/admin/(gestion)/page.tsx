import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Liste, type Message } from "@/components/admin/Liste";
import { PageAdmin } from "@/components/admin/PageAdmin";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { lireVehicules } from "@/lib/admin";

export const metadata: Metadata = { title: "Mes véhicules" };

export default async function MesVehiculesPage({ searchParams }: { searchParams: Promise<{ fait?: string; id?: string }> }) {
  const vehicules = await lireVehicules();
  const { fait, id } = await searchParams;
  const v = vehicules.find((x) => x.id === id);

  // Retour du formulaire
  let arrivee: Message | undefined;
  if (fait === "absent") arrivee = { texte: "Ce véhicule n’existe plus." };
  else if (v) {
    arrivee = {
      texte: `${v.marque} ${v.modele} : ${fait === "ajoute" ? "c’est en ligne." : "vos changements sont enregistrés."}`,
      lien: v.statut === "en_ligne" ? `/acheter/${v.id}` : undefined,
    };
  }
  return (
    <PageAdmin
      titre="Mes véhicules"
      action={
        <ButtonLink href="/admin/nouveau" icon={Plus} className="max-sm:w-full">
          Ajouter un véhicule
        </ButtonLink>
      }
    >
      <Container className="pt-14 pb-28 lg:pt-24">
        <Liste vehicules={vehicules} arrivee={arrivee} />
      </Container>
    </PageAdmin>
  );
}
