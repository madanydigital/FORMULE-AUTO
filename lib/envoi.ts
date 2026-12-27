/** Le formulaire est actif quand ces deux variables sont remplies dans Vercel. */
export const formulaireActif = () => Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
