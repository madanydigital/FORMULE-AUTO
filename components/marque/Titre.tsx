import { Traits } from "@/components/marque/Marque";

/** Titre de section : les deux traits filent, puis les mots montent un à un. */
export function Titre({ id, children, clair = false }: { id?: string; children: string; clair?: boolean }) {
  return (
    <h2 id={id} data-vu className="repere titre flex items-start gap-3 text-[1.85rem] uppercase sm:gap-5 sm:text-[2.6rem] lg:text-[2.75rem]">
      <Traits className={`mt-[0.2em] w-[1.55em] ${clair ? "text-white" : "text-rouge"}`} />
      <span className="min-w-0">
        {children.split(" ").map((mot, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="mot">
              <span style={{ ["--i" as string]: i }}>{mot}</span>
            </span>
          </span>
        ))}
      </span>
    </h2>
  );
}
