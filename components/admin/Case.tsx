import { Check } from "lucide-react";

/** Case à cocher avec son texte, facile à toucher du doigt. */
export function Case({ cochee, changer, children }: { cochee: boolean; changer: (c: boolean) => void; children: string }) {
  return (
    <label className="relative mt-3 flex min-h-12 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={cochee} onChange={(e) => changer(e.target.checked)} className="peer coche" />
      <Check aria-hidden className="pointer-events-none absolute left-0 size-7 scale-0 p-1 text-white transition-transform duration-200 peer-checked:scale-100" strokeWidth={3.5} />
      {children}
    </label>
  );
}
