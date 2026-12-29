import type { Metadata } from "next";
import { Formulaire } from "@/components/admin/Formulaire";
import { PageAdmin } from "@/components/admin/PageAdmin";
import { exigerAdministrateur } from "@/lib/admin";

export const metadata: Metadata = { title: "Ajouter un véhicule" };

export default async function NouveauPage() {
  await exigerAdministrateur();
  return (
    <PageAdmin retour titre="Ajouter un véhicule">
      <Formulaire />
    </PageAdmin>
  );
}
