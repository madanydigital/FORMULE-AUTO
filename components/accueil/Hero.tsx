import Link from "next/link";
import { ArrowRight, HandCoins, KeyRound } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { EtatOuverture } from "@/components/ui/EtatOuverture";
import { Photo } from "@/components/marque/Photo";
import { photo } from "@/lib/photos";

const rang = (i: number) => ({ ["--i" as string]: i });

function Ligne({ i, children }: { i: number; children: string }) {
  return (
    <span className="masque entre-ligne" style={rang(i)}>
      <span>{children}</span>
    </span>
  );
}

/** Mêmes icônes que dans la bande défilante. */
const ICONES = { acheter: KeyRound, vendre: HandCoins };

function Choix({ sens, titre, detail }: { sens: "acheter" | "vendre"; titre: string; detail: string }) {
  const Icone = ICONES[sens];
  return (
    <Link href={`/${sens}`} className={`choix choix-${sens}`}>
      <Icone aria-hidden className={`size-6.5 shrink-0 ${sens === "vendre" ? "text-rouge" : ""}`} />
      <span className="mr-auto">
        <span className="block text-lg leading-tight font-bold whitespace-nowrap lg:max-xl:text-base">{titre}</span>
        <span className="mt-0.5 block text-[0.95rem] leading-tight whitespace-nowrap sm:text-sm lg:max-xl:hidden">{detail}</span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 lg:max-xl:hidden" />
    </Link>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="titre" className="hero sur-noir relative isolate flex flex-col bg-noir text-white lg:justify-center">
      {/* Voiture entière : au-dessus du texte sur mobile et tablette, à droite sur ordinateur */}
      <div className="hero-photo relative -z-10 overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:left-[44%]">
        <Photo src={photo("accueil")} position="object-[50%_60%]" alt="" sizes="(min-width: 1024px) 60vw, 100vw" eager />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-noir to-transparent" />
        <div className="absolute inset-y-0 left-0 w-[38%] bg-[linear-gradient(to_right,var(--color-noir),rgb(2_3_7/0.66)_22%,rgb(2_3_7/0.3)_48%,rgb(2_3_7/0.08)_76%,transparent)] max-lg:hidden" />
      </div>
      <Container className="pt-3 pb-7 md:pt-5 md:pb-12 lg:py-8">
        <div className="lg:w-[43%]">
          <div className="entre">
            <EtatOuverture className="text-[0.95rem] sm:text-base" />
          </div>
          <h1 id="titre" className="titre mt-2 text-[min(8.4vw,3.4rem)] uppercase md:mt-3 lg:whitespace-nowrap lg:text-[min(3.7vw,7svh,3.2rem)]">
            <Ligne i={1}>Achat et vente</Ligne> <Ligne i={2}>de véhicules</Ligne> <Ligne i={3}>d’occasion</Ligne>
          </h1>
          <div className="entre mt-5 grid gap-2.5 sm:grid-cols-2 lg:mt-8 lg:gap-3" style={rang(4)}>
            <Choix sens="acheter" titre="Je veux acheter" detail="Voir les véhicules" />
            <Choix sens="vendre" titre="Je veux vendre" detail="Présenter votre véhicule" />
          </div>
          <p className="entre mt-5 max-w-xl text-white/80 lg:mt-6 xl:text-lg" style={rang(5)}>
            Voiture, moto ou scooter : vous cherchez ou vous vendez ? <span className="whitespace-nowrap">Appelez-nous</span> ou passez nous voir : les véhicules sont
            visibles sur place.
          </p>
        </div>
      </Container>
    </section>
  );
}
