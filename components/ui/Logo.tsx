import Image from "next/image";

/** Logo d'origine, version sombre. La fusion évite de voir le rectangle presque noir du fichier. */
export function Logo({ className = "", sizes = "160px" }: { className?: string; sizes?: string }) {
  return (
    <Image
      src="/logo/formule-auto-sombre.png"
      alt="Formule Auto France"
      width={1372}
      height={594}
      sizes={sizes}
      quality={90}
      loading="eager"
      className={`h-auto mix-blend-lighten ${className}`}
    />
  );
}
