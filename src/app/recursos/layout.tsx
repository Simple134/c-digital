import type { Metadata } from "next";

// page.tsx es cliente; la metadata de la ruta vive aquí.
export const metadata: Metadata = {
  title: "Recursos gratis de marketing digital para pymes",
  description:
    "Descarga plantillas, ebooks, flujos de trabajo y herramientas de marketing digital para impulsar tu negocio. Recursos gratuitos y premium de C Digital.",
  alternates: { canonical: "/recursos" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
