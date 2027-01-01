/** Coordonnées de l'entreprise : le seul endroit à corriger. */
export const site = {
  name: "Formule Auto France",
  phone: { display: "06 43 82 75 97", e164: "+33643827597" },
  email: "formuleautofrance@gmail.com",
  address: { street: "23 rue du Vellein", postalCode: "38090", city: "Villefontaine" },

  /** Passer à false quand les horaires sont confirmés : la mention « provisoires » disparaît. */
  hoursProvisional: true,
  hours: [
    { label: "Lundi au samedi", value: "8h30 - 17h30", closed: false },
    { label: "Dimanche", value: "Fermé", closed: true },
  ],
  /** Sert à l'état « Ouvert / Fermé » : jours 0 (dimanche) à 6 (samedi), heures en minutes. */
  opening: { days: [1, 2, 3, 4, 5, 6], from: 8 * 60 + 30, to: 17 * 60 + 30 },

  /** Adresse de la boutique Leboncoin. */
  leboncoin: "https://www.leboncoin.fr/profile/c4906d28-d383-4f4e-b0e7-df6ec5336fb1/offers",

  social: {
    instagram: "https://www.instagram.com/formuleautofrance/",
    tiktok: "https://www.tiktok.com/@formuleautofrance",
    facebook: "https://www.facebook.com/people/Formule-auto-france/61597926196501/",
  },
};
