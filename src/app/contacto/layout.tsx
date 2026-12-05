import type { Metadata } from "next";

// page.tsx es cliente; la metadata de la ruta vive aquí.
export const metadata: Metadata = {
  title: "Contacto: cotiza tu proyecto de marketing o diseño web",
  description:
    "Cuéntanos tu idea y te respondemos en menos de 24 horas con una propuesta personalizada de marketing digital, diseño web o branding para tu negocio.",
  alternates: { canonical: "/contacto" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
