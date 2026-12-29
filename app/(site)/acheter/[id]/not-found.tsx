import { PageAbsente } from "@/components/layout/PageAbsente";

/** Véhicule vendu ou supprimé : l'ancien lien mène ici. */
export default function VehiculeAbsent() {
  return (
    <PageAbsente
      titre="Ce véhicule n’est plus en ligne"
      texte="Regardez nos autres véhicules, ou appelez-nous pour nous dire ce que vous cherchez."
      href="/acheter"
      lien="Voir les véhicules"
    />
  );
}
