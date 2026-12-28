import { Container } from "@/components/ui/Container";
import { Monogramme, Traits } from "@/components/marque/Marque";

/** En-tête des pages intérieures : monogramme FA géant au trait, titre qui monte. */
export function EnTetePage({ titre, intro, mascotte, children }: { titre: string | string[]; intro: string; mascotte?: React.ReactNode; children?: React.ReactNode }) {
  const lignes = [titre].flat();
  // Un titre long est composé plus petit pour tenir sur téléphone.
  const taille =
    lignes.length > 1
      ? "text-[min(7.6vw,3rem)] lg:text-5xl xl:text-[4rem]"
      : lignes[0].length > 8
        ? "text-[min(9.6vw,3.2rem)] lg:text-6xl xl:text-7xl"
        : "text-[min(11.5vw,3.2rem)] lg:text-7xl";
  const rang = (i: number) => ({ ["--i" as string]: i });
  return (
    <section className="sur-noir relative isolate overflow-hidden bg-noir text-white">
      <Monogramme className="parallaxe-haut absolute top-[14%] right-[-45%] -z-10 h-[62%] text-white/20 sm:right-[-20%] lg:right-[-7%] lg:h-[74%]" />
      <Container className="relative pt-12 pb-14 sm:pt-16 lg:pt-24 lg:pb-28">
        <h1 className={`titre flex items-start gap-4 uppercase sm:gap-6 ${taille}`}>
          <Traits className="entre mt-[0.2em] w-[1.55em] text-rouge" />
          <span>
            {lignes.map((l, i) => (
              <span key={l} className="masque entre-ligne" style={rang(1 + i)}>
                <span>{l} </span>
              </span>
            ))}
          </span>
        </h1>
        <p className={`entre mt-6 max-w-xl text-lg text-white/80 sm:text-xl ${mascotte ? "sm:max-lg:max-w-[25rem]" : ""}`} style={rang(3)}>
          {intro}
        </p>
        <div className="entre mt-8" style={rang(4)}>
          {children}
        </div>
        {mascotte}
      </Container>
    </section>
  );
}
