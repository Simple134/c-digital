import type { Metadata } from "next";

// page.tsx es cliente; la metadata de la ruta vive aquí.
export const metadata: Metadata = {
  title: "Nosotros: conoce al equipo de la agencia",
  description:
    "Conoce al equipo de C Digital. No somos la típica agencia: convertimos el caos digital de tu negocio en resultados que puedes medir, desde el Cibao.",
  alternates: { canonical: "/nosotros" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
