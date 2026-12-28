/** Règles relues sur les fiches de service-public.gouv.fr. Changer la date après chaque nouvelle relecture. */
export const verifieLe = "28 décembre 2026";

const fiche = (code: string) => `https://www.service-public.gouv.fr/particuliers/vosdroits/${code}`;
export const fiches = {
  vendre: fiche("F1707"),
  sansControle: fiche("F16540"),
  gage: fiche("F34107"),
  location: fiche("F2437"),
  nonRoulant: fiche("F17375"),
  nonGage: fiche("R52957"),
  cession: fiche("R20300"),
  declarer: fiche("R41137"),
  acheter: fiche("F1050"),
  assurance: fiche("F2628"),
  professionnel: fiche("F20324"),
  provisoire: fiche("F16542"),
  delai: fiche("F11475"),
};

export type EtapeDemarche = { titre: string; texte: string; liste?: string[]; lien?: { href: string; label: string } };

export const jeVends: EtapeDemarche[] = [
  {
    titre: "Obtenir le non-gage",
    texte: "Ce certificat est gratuit sur HistoVec. Il doit dater de moins de 15 jours quand vous le remettez à l’acheteur. Son nom officiel est « certificat de situation administrative ».",
    lien: { href: fiches.nonGage, label: "Accéder à HistoVec" },
  },
  {
    titre: "Remplir le certificat de cession",
    texte: "C’est le Cerfa 15776. Imprimez-le en 2 exemplaires, à signer par le vendeur et par l’acheteur. Chacun garde le sien.",
    lien: { href: fiches.cession, label: "Cerfa 15776" },
  },
  {
    titre: "Barrer la carte grise",
    texte: "Écrivez dessus « vendu le », la date et l’heure, puis signez. S’il y a plusieurs titulaires, tous signent. Remettez-la ensuite à l’acheteur.",
  },
  {
    titre: "Déclarer la vente",
    texte: "Faites-le sur le site de l’ANTS, dans les 15 jours qui suivent la vente. Vous obtenez un code de cession, valable 15 jours : transmettez-le à l’acheteur.",
    lien: { href: fiches.declarer, label: "Déclarer la vente en ligne" },
  },
  {
    titre: "Prévenir votre assureur",
    texte: "Dites-lui que le véhicule est vendu, pour qu’il mette fin au contrat.",
  },
];

export const jAchete: EtapeDemarche[] = [
  {
    titre: "Récupérer les documents",
    texte: "Pour un véhicule déjà immatriculé en France, le vendeur vous remet :",
    liste: [
      "la carte grise barrée, datée et signée",
      "votre exemplaire du certificat de cession",
      "le code de cession",
      "le certificat de non-gage de moins de 15 jours",
      "le contrôle technique de moins de 6 mois, si le véhicule y est soumis",
    ],
    lien: { href: fiches.acheter, label: "Vérifier la liste selon votre cas" },
  },
  {
    titre: "Assurer le véhicule",
    texte: "Faites-le avant de rouler. L’assurance est obligatoire, même pour une voiture qui reste au garage.",
    lien: { href: fiches.assurance, label: "L’assurance obligatoire" },
  },
  {
    titre: "Demander la carte grise",
    texte: "Vous avez 1 mois. La demande se fait en ligne, sur le site de l’ANTS, ou chez un professionnel habilité par le ministère de l’Intérieur. Ce professionnel fixe le prix de son service.",
    lien: { href: fiches.acheter, label: "Faire la demande" },
  },
  {
    titre: "Rouler avec le certificat provisoire",
    texte: "Vous l’obtenez à la fin de la demande. Il est valable 1 mois, en France uniquement.",
    lien: { href: fiches.provisoire, label: "Le certificat provisoire" },
  },
  {
    titre: "Recevoir la carte grise",
    texte: "Elle arrive par courrier, à votre adresse. Le délai varie selon les dossiers.",
    lien: { href: fiches.delai, label: "Suivre l’envoi" },
  },
];
