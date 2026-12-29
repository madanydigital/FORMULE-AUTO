import { Habillage } from "@/components/layout/Habillage";
import { PageAbsente } from "@/components/layout/PageAbsente";

export default function NotFound() {
  return (
    <Habillage>
      <PageAbsente
        titre="Cette page n’est pas disponible"
        texte="Revenez à l’accueil ou appelez-nous, nous vous répondrons directement."
        href="/"
        lien="Retour à l’accueil"
      />
    </Habillage>
  );
}
