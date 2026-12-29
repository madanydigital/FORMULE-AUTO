import { type Champ, champs, estFacultatif, type Formule, longs, options } from "@/lib/demande";

const attributs: Partial<Record<Champ, React.InputHTMLAttributes<HTMLInputElement>>> = {
  recherche: { placeholder: "Marque, modèle…" },
  budget: { inputMode: "numeric", placeholder: "En euros" },
  annee: { inputMode: "numeric", maxLength: 4 },
  kilometrage: { inputMode: "numeric" },
  cylindree: { placeholder: "Ex. 125 cm³" },
  nom: { autoComplete: "name" },
  telephone: { type: "tel", autoComplete: "tel" },
  email: { type: "email", autoComplete: "email" },
};
const exemples: Partial<Record<Champ, string>> = {
  etat: "Entretien, défauts éventuels, contrôle technique",
  defauts: "Rayures, voyant allumé, panne…",
};
/** Réponses courtes : des boutons plutôt qu'une liste. */
const enBoutons: Champ[] = ["genre", "roulant", "credit"];

/** Un champ du formulaire, avec son nom et son erreur. */
export function ChampSaisie({
  formule,
  champ: c,
  valeur = "",
  erreur,
  changer,
}: {
  formule: Formule;
  champ: Champ;
  valeur?: string;
  erreur?: string;
  changer: (champ: Champ, valeur: string) => void;
}) {
  const id = `champ-${c}`;
  const facultatif = estFacultatif(formule, c);
  const nom = (
    <>
      {champs[c]}
      {facultatif && <span className="font-normal text-gris"> (facultatif)</span>}
    </>
  );
  const message = erreur && (
    <p id={`${id}-erreur`} className="mt-1.5 text-[0.95rem] font-semibold text-rouge">
      {erreur}
    </p>
  );
  const description = erreur ? `${id}-erreur` : undefined;

  if (enBoutons.includes(c)) {
    return (
      <fieldset aria-describedby={description} className={c === "genre" ? "sm:col-span-2" : ""}>
        <legend className="mb-1.5 font-semibold">{nom}</legend>
        <div className="flex gap-2">
          {options[c]!.map((o, i) => (
            <label key={o} className="flex-1 cursor-pointer">
              <input
                type="radio"
                id={i === 0 ? id : undefined}
                name={c}
                value={o}
                checked={valeur === o}
                onChange={() => changer(c, o)}
                className="peer sr-only"
              />
              <span className="reponse">{o}</span>
            </label>
          ))}
        </div>
        {message}
      </fieldset>
    );
  }

  const commun = {
    id,
    name: c,
    value: valeur,
    className: "champ",
    "aria-required": !facultatif,
    "aria-invalid": Boolean(erreur),
    "aria-describedby": description,
  };
  return (
    <div className={longs.includes(c) ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {nom}
      </label>
      {options[c] ? (
        <select {...commun} onChange={(e) => changer(c, e.target.value)}>
          <option value="">Choisir</option>
          {options[c].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : longs.includes(c) ? (
        <textarea {...commun} rows={c === "message" ? 4 : 3} placeholder={exemples[c]} onChange={(e) => changer(c, e.target.value)} />
      ) : (
        <input {...commun} {...attributs[c]} onChange={(e) => changer(c, e.target.value)} />
      )}
      {message}
    </div>
  );
}
