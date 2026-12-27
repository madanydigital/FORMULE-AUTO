import Image from "next/image";

/** Mascotte fournie par Formule Auto (public/mascotte). Largeurs des fichiers, tous hauts de 1200 px. */
const poses = { pouce: 829, bonjour: 895, cles: 849, course: 872 };

/** Décorative : la hauteur se règle avec `className`, la largeur suit. */
export function Mascotte({ pose, className = "" }: { pose: keyof typeof poses; className?: string }) {
  return (
    <Image
      src={`/mascotte/${pose}.webp`}
      alt=""
      width={poses[pose]}
      height={1200}
      sizes="(min-width: 1024px) 380px, 240px"
      className={`pointer-events-none w-auto max-w-none select-none ${className}`}
    />
  );
}
