"use client";


/** « text/plain » côté client : évite l'avertissement de React sur les balises <script>. */
export function ScriptAmorce({ code }: { code: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}

