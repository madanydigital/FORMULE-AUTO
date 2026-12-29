import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Connexion } from "@/components/admin/Connexion";
import { Monogramme } from "@/components/marque/Marque";
import { Mascotte } from "@/components/marque/Mascotte";
import { Logo } from "@/components/ui/Logo";
import { clientSession, estAdministrateur } from "@/lib/admin";
import { supabaseUrl } from "@/lib/supabase";

export const metadata: Metadata = { title: "Connexion" };

/** Une base injoignable ne doit pas empêcher d'afficher le formulaire. */
const dejaConnecte = async () => {
  const supabase = await clientSession();
  return estAdministrateur(supabase).catch(() => false);
};

export default async function ConnexionPage() {
  if (supabaseUrl && (await dejaConnecte())) redirect("/admin");
  return (
    <main className="sur-noir relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-noir px-5 py-8 text-white">
      <Monogramme className="absolute top-[4%] left-1/2 -z-10 w-[150%] max-w-none -translate-x-1/2 text-white/15 lg:w-[95%]" />
      <div className="w-full max-w-md">
        <div className="flex items-end justify-between">
          <Logo className="mb-7 w-36 sm:w-44" sizes="180px" />
          <Mascotte enTete pose="bonjour" className="h-36 sm:h-48" />
        </div>
        <div className="relative overflow-hidden bg-white p-5 pt-9 text-texte sm:p-10">
          <span aria-hidden className="absolute top-0 -left-6 h-2.5 w-40 -skew-x-[31.5deg] bg-rouge" />
          <h1 className="titre text-[1.7rem] uppercase sm:text-4xl">Connexion</h1>
          <p className="mt-2 text-gris">Pour gérer les véhicules du site.</p>
          <Connexion />
        </div>
        <Link href="/" prefetch={false} className="mt-4 inline-flex min-h-12 items-center font-semibold text-white/85 underline-offset-4 hover:text-white hover:underline">
          Retour au site
        </Link>
      </div>
    </main>
  );
}
