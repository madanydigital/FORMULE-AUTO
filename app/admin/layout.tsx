import type { Metadata } from "next";

// Jamais dans Google, même après le lancement officiel du site
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
