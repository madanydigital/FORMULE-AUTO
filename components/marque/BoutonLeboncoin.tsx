import Image from "next/image";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { site } from "@/data/site";

const logo = <Image src="/logo/leboncoin.webp" alt="Leboncoin" width={640} height={118} className="h-6 w-auto shrink-0" />;

/** Boutique Leboncoin. Sans adresse dans data/site.ts, le logo s'affiche avec « Bientôt » et ne se clique pas. */
export function BoutonLeboncoin() {
  if (site.leboncoin) {
    return (
      <ButtonLink href={site.leboncoin} variant="blanc">
        <span>Notre boutique</span>
        {logo}
      </ButtonLink>
    );
  }
  return (
    <span className={buttonClasses("blanc", "pointer-events-none")}>
      {logo}
      <span className="font-semibold text-gris">Bientôt</span>
    </span>
  );
}
