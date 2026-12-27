import { site } from "@/data/site";

const price = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("fr-FR");

export const formatPrice = (n: number) => price.format(n);
export const formatKm = (n: number) => `${number.format(n)} km`;

const address = `${site.address.street}, ${site.address.postalCode} ${site.address.city}`;

export const telHref = `tel:${site.phone.e164}`;
export const mailHref = `mailto:${site.email}`;
export const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
