"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const heure = (m: number) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;

/** État à l'heure de Paris, quel que soit le fuseau du visiteur. Format « ouvert|détail ». */
export function etatOuverture(date = new Date()): string {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const lire = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  const jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(lire("weekday"));
  const minutes = Number(lire("hour")) * 60 + Number(lire("minute"));
  const { days, from, to } = site.opening;

  if (days.includes(jour) && minutes >= from && minutes < to) return `ouvert|jusqu’à ${heure(to)}`;
  if (days.includes(jour) && minutes < from) return `ferme|ouvre à ${heure(from)}`;
  for (let k = 1; k <= 7; k++) {
    const j = (jour + k) % 7;
    if (days.includes(j)) return `ferme|ouvre ${k === 1 ? "demain" : JOURS[j]} à ${heure(from)}`;
  }
  return "ferme|";
}

const abonner = (maj: () => void) => {
  const id = setInterval(maj, 30_000);
  return () => clearInterval(id);
};

export function EtatOuverture({ className = "" }: { className?: string }) {
  // Rien côté serveur : la page est générée à l'avance, l'heure dépend de la visite.
  const etat = useSyncExternalStore(abonner, () => etatOuverture(), () => null);
  const [code, detail] = etat?.split("|") ?? [];
  const ouvert = code === "ouvert";
  return (
    <p className={`flex min-h-7 items-center gap-2.5 ${className}`}>
      {etat && (
        <>
          <span aria-hidden className={`h-4 w-2.5 -skew-x-[31.5deg] ${ouvert ? "bg-ouvert" : "bg-rouge-vif"}`} />
          <span>
            <strong className="font-bold">{ouvert ? "Ouvert" : "Fermé"}</strong>
            {detail && <span className="opacity-75">, {detail}</span>}
          </span>
        </>
      )}
    </p>
  );
}
