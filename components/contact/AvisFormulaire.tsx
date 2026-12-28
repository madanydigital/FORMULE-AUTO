import { site } from "@/data/site";
import { telHref } from "@/lib/format";

/** Au-dessus du formulaire tant que rien ne peut partir : hors service, ou aperçu de l'animation. */
export function AvisFormulaire({ actif, apercu }: { actif: boolean; apercu: boolean }) {
  if (apercu) {
    return (
      <p className="mb-8 border-l-4 border-rouge bg-fond p-5">
        <strong>Aperçu de l’envoi.</strong> Aucun message ne part d’ici : cliquez sur « Envoyer ma demande » pour voir l’animation.
      </p>
    );
  }
  if (actif) return null;
  return (
    <div className="mb-8 border-l-4 border-rouge bg-fond p-5">
      <p className="font-bold">Le formulaire n’est pas encore en service.</p>
      <p className="mt-1">
        Aucun message ne peut partir d’ici pour le moment. Appelez-nous au{" "}
        <a href={telHref} className="font-bold whitespace-nowrap underline underline-offset-4">
          {site.phone.display}
        </a>
        .
      </p>
    </div>
  );
}
