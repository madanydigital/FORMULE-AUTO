import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Formulaire } from "@/components/admin/Formulaire";
import { PageAdmin } from "@/components/admin/PageAdmin";
import { lireVehicule } from "@/lib/admin";

export const metadata: Metadata = { title: "Modifier un véhicule" };

export default async function ModifierPage({ params }: { params: Promise<{ id: string }> }) {
  const v = await lireVehicule((await params).id);
  if (!v) redirect("/admin?fait=absent");
  return (
    <PageAdmin retour titre={`${v.marque} ${v.modele}`}>
      <Formulaire vehicule={v} />
    </PageAdmin>
  );
}
