import type { Metadata } from "next";

// page.tsx es cliente; la metadata de la ruta vive aquí.
export const metadata: Metadata = {
  title: "Blog de marketing digital para pymes dominicanas",
  description:
    "Guías y consejos de marketing digital, diseño web y tecnología para pymes dominicanas. Aprende a vender más y a digitalizar tu negocio paso a paso.",
  alternates: { canonical: "/blog" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
