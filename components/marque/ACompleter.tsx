import { apercu } from "@/data/apercu";

/** Information à demander au client : visible en version de test, absente du site officiel. */
export function ACompleter({ children }: { children: React.ReactNode }) {
  if (!apercu) return null;
  return (
    <p className="mt-4 border border-dashed border-rouge bg-white p-4 text-[0.95rem] text-texte">
      <strong className="mr-1.5 text-rouge">À COMPLÉTER</strong> {children}
    </p>
  );
}
