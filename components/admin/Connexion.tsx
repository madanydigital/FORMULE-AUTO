"use client";

import { useActionState, useState } from "react";
import { connecter } from "@/app/admin/actions";
import { buttonClasses } from "@/components/ui/Button";

export function Connexion() {
  const [etat, action, enCours] = useActionState(connecter, {});
  const [visible, setVisible] = useState(false);
  return (
    <form action={action} className="mt-7">
      <label htmlFor="email" className="mb-1.5 block font-semibold">
        Adresse mail
      </label>
      <input id="email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={etat.email} className="champ" />

      <label htmlFor="motdepasse" className="mt-5 mb-1.5 block font-semibold">
        Mot de passe
      </label>
      <div className="relative">
        <input id="motdepasse" name="motdepasse" type={visible ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" spellCheck={false} required className="champ pr-28!" />
        <button type="button" onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 px-4 font-semibold text-gris underline-offset-4 hover:text-texte hover:underline">
          {visible ? "Masquer" : "Afficher"}
          <span className="sr-only"> le mot de passe</span>
        </button>
      </div>

      {etat.erreur && !enCours && (
        <p role="alert" className="apparait mt-5 border-l-4 border-rouge bg-fond p-4 font-semibold">
          {etat.erreur}
        </p>
      )}
      <button type="submit" disabled={enCours} className={buttonClasses("rouge", `mt-7 w-full ${enCours ? "btn-envoi" : ""}`)}>
        {enCours ? "Connexion en cours" : "Se connecter"}
      </button>
    </form>
  );
}
