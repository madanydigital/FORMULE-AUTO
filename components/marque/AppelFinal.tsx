import { Phone } from "lucide-react";
import { Bord } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";
import { Titre } from "@/components/marque/Titre";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { telHref } from "@/lib/format";

/** Bloc rouge de fin de page. `dessus` = couleur de la section précédente. Mascotte à retirer si la page en a déjà une. */
export function AppelFinal({ dessus = "bg-white", mascotte = true }: { dessus?: string; mascotte?: boolean }) {
  return (
    <section aria-labelledby="appel" className="sur-noir relative isolate overflow-hidden bg-rouge text-white">
      <div aria-hidden className="absolute inset-y-0 -right-60 left-[72%] -z-10 origin-bottom-left -skew-x-[31.5deg] bg-noir max-lg:hidden" />
      <Bord className={dessus} ou="30%" />
      <Container className={`relative pt-24 md:pb-16 lg:pt-32 lg:pb-24 ${mascotte ? "" : "pb-16"}`}>
        <div className="md:max-w-[68%] xl:max-w-none">
          <Titre id="appel" clair>
            {"Une question\u00a0? Appelez-nous"}
          </Titre>
          <div data-vu className="monte mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={telHref} variant="blanc" icon={Phone}>
              Appeler
            </ButtonLink>
            <ButtonLink href="/contact#formulaire" variant="noir">
              Écrire
            </ButtonLink>
          </div>
        </div>
        {mascotte && <Mascotte pose="pouce" className="mx-auto mt-10 h-64 md:absolute md:right-8 md:bottom-0 md:mt-0 md:h-[82%] md:max-h-80" />}
      </Container>
    </section>
  );
}
