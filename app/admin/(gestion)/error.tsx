"use client";

import { RotateCcw } from "lucide-react";
import { PageAdmin } from "@/components/admin/PageAdmin";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function Erreur({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageAdmin titre="La page ne s’affiche pas">
      <Container className="pt-14 pb-28 lg:pt-24">
        <p className="max-w-lg text-lg">La base des véhicules n’a pas répondu. Vérifiez votre connexion internet, puis réessayez. Vos véhicules sont toujours là.</p>
        <button type="button" onClick={() => retry()} className={buttonClasses("rouge", "mt-7")}>
          <RotateCcw aria-hidden className="size-5" />
          Réessayer
        </button>
      </Container>
    </PageAdmin>
  );
}
