import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { legalNav, mainNav } from "@/data/navigation";
import { site } from "@/data/site";
import { mailHref, telHref } from "@/lib/format";

const link = "inline-block py-1.5 transition-colors duration-200 hover:text-white hover:underline underline-offset-4";

function Title({ children }: { children: React.ReactNode }) {
  return <h2 className="titre mb-3 text-lg text-white">{children}</h2>;
}

export function Footer() {
  return (
    <footer className="sur-noir relative bg-noir text-white/75">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr] lg:py-20">
        <div>
          <Logo className="w-48" sizes="192px" />
          <p className="mt-5 max-w-60">Achat et vente de voitures, motos et scooters d’occasion à {site.address.city}.</p>
        </div>

        <nav aria-label="Pages du site">
          <Title>Pages</Title>
          <ul>
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <Title>Contact</Title>
          <ul>
            <li>
              <a href={telHref} className={link}>
                {site.phone.display}
              </a>
            </li>
            <li>
              <a href={mailHref} className={link}>
                {site.email}
              </a>
            </li>
            <li className="py-1.5">
              <address className="not-italic">
                {site.address.street}
                <br />
                {site.address.postalCode} {site.address.city}
              </address>
            </li>
          </ul>
        </div>

        <div>
          <Title>Nous suivre</Title>
          <ul>
            {[
              ["Instagram", site.social.instagram],
              ["TikTok", site.social.tiktok],
              ["Facebook", site.social.facebook],
              ["Leboncoin", site.leboncoin],
            ].map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                  {label}
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/15">
        <Container className="flex flex-col gap-2 py-5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}</p>
          <ul className="flex flex-wrap gap-x-6">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}
