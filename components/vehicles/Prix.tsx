import { formatPrice } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

/** Prix sur l'étiquette rouge inclinée. */
export function Prix({ vehicle: v, className = "" }: { vehicle: Vehicle; className?: string }) {
  return (
    <p className={`etiquette titre relative self-start bg-rouge pr-8 text-white tabular-nums ${v.prix === null ? "text-base" : "text-2xl"} [--h:3rem] ${className}`}>
      {v.prix === null ? "Prix à compléter" : formatPrice(v.prix)}
      {v.aDebattre && <span className="ml-2 text-sm">à débattre</span>}
    </p>
  );
}
