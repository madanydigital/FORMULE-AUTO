/**
 * Exécuté dans <head> avant le premier affichage (la fonction est sérialisée :
 * elle doit rester autonome).
 * - html[data-anim] : autorise les états « avant apparition ».
 * - html[data-ouverture] : ouverture de l'accueil, une seule fois par visite.
 */
export function amorce() {
  const d = document.documentElement;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  d.setAttribute("data-anim", "");
  try {
    if (location.pathname === "/" && !location.hash && !sessionStorage.getItem("fa-ouverture")) {
      sessionStorage.setItem("fa-ouverture", "1");
      d.setAttribute("data-ouverture", "");
      setTimeout(() => d.removeAttribute("data-ouverture"), 1700);
    }
  } catch {
    /* stockage indisponible : pas d'ouverture */
  }
  // Si le moteur ne démarre pas, on affiche tout.
  setTimeout(() => {
    if (!d.hasAttribute("data-moteur")) d.removeAttribute("data-anim");
  }, 4000);
}
