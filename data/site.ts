/** Coordonnées de l'entreprise : le seul endroit à corriger. */
export const site = {
  name: "Formule Auto France",
  phone: { display: "06 43 82 75 97", e164: "+33643827597" },
  email: "formuleauto38@gmail.com",
  address: { street: "23 rue du Vellein", postalCode: "38090", city: "Villefontaine" },

  /** Passer à false quand les horaires sont confirmés : la mention « provisoires » disparaît. */
  hoursProvisional: true,
  hours: [
    { label: "Lundi au samedi", value: "8h30 - 17h30", closed: false },
    { label: "Dimanche", value: "Fermé", closed: true },
  ],
  /** Sert à l'état « Ouvert / Fermé » : jours 0 (dimanche) à 6 (samedi), heures en minutes. */
  opening: { days: [1, 2, 3, 4, 5, 6], from: 8 * 60 + 30, to: 17 * 60 + 30 },

  /** À COMPLÉTER : adresse de la boutique Leboncoin (https://…). Vide : logo visible, sans lien. */
  leboncoin: "",

  social: {
    instagram: "https://www.instagram.com/formuleauto38/",
    tiktok: "https://www.tiktok.com/@formuleauto38",
  },
};
