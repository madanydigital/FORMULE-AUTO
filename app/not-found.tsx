import { Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Mascotte } from "@/components/marque/Mascotte";
import { Container } from "@/components/ui/Container";
import { telHref } from "@/lib/format";

export default function NotFound() {
  return (
    <Container className="grid items-center gap-12 py-16 sm:py-24 md:grid-cols-[1fr_auto]">
      <div>
        <h1 className="titre text-3xl uppercase sm:text-5xl">Cette page n’est pas disponible</h1>
        <p className="mt-4 max-w-lg text-lg text-gris">Revenez à l’accueil ou appelez-nous, nous vous répondrons directement.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Retour à l’accueil</ButtonLink>
          <ButtonLink href={telHref} variant="noir" icon={Phone}>
            Appeler
          </ButtonLink>
        </div>
      </div>
      <Mascotte pose="course" className="mx-auto h-64 lg:h-96" />
    </Container>
  );
}
