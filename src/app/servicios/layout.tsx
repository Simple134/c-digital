import type { Metadata } from "next";

// page.tsx es cliente; la metadata de la ruta vive aquí.
export const metadata: Metadata = {
  title: "Servicios de marketing digital y diseño web",
  description:
    "Desarrollo web y diseño UX, branding, SEO y marketing digital, apps y sistemas, y producción audiovisual para pymes de República Dominicana.",
  alternates: { canonical: "/servicios" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
