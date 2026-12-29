import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { optionsCookies, supabaseCle, supabaseUrl } from "@/lib/supabase";

/**
 * Espace administrateur : prolonge la connexion et envoie les visiteurs non connectés
 * vers la page de connexion. Les droits sont vérifiés ensuite, dans chaque page et
 * chaque action (lib/admin.ts), puis par la base elle-même.
 */
export async function proxy(request: NextRequest) {
  let reponse = NextResponse.next({ request });
  if (!supabaseUrl) return reponse;

  const supabase = createServerClient(supabaseUrl, supabaseCle, {
    cookieOptions: optionsCookies,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(liste, entetes) {
        liste.forEach(({ name, value }) => request.cookies.set(name, value));
        reponse = NextResponse.next({ request });
        liste.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
        Object.entries(entetes).forEach(([nom, valeur]) => reponse.headers.set(nom, valeur));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims && request.method === "GET" && request.nextUrl.pathname !== "/admin/connexion") {
    const redirection = NextResponse.redirect(new URL("/admin/connexion", request.url));
    // Efface aussi les cookies d'une connexion expirée
    reponse.cookies.getAll().forEach((c) => redirection.cookies.set(c));
    return redirection;
  }
  return reponse;
}

export const config = { matcher: ["/admin/:path*"] };
