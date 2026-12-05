import type { Metadata } from "next";

// page.tsx es cliente; la metadata de la ruta vive aquí.
export const metadata: Metadata = {
  title: "Auditoría digital gratuita para tu negocio",
  description:
    "Auditoría digital gratuita: marca qué está fallando en tu negocio y te diremos con honestidad qué necesitas para vender más. Hecha por C Digital.",
  alternates: { canonical: "/form" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
