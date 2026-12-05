import type { Metadata } from "next";
import ProyectoLayout from "@/components/ui/ProyectoLayout";

export const metadata: Metadata = {
  title: "Vitalia Wellness Space: caso de SEO local en La Vega",
  description:
    "Caso de SEO local para Vitalia Wellness Space, centro de bienestar para mujeres en La Vega: posicionamiento en Google y comunicación de su nueva marca.",
  alternates: { canonical: "/trabajos/seo" },
};

export default function ProyectoSeo() {
  return (
    <ProyectoLayout
      category="SEO / Marketing Digital"
      title="Vitalia Wellness Space"
      publishedDate="2024"
      country="Rep. Dominicana"
      industry="Bienestar Femenino"
      service="SEO & Marketing Digital"
      heroImg="/proyectos/seo/Vitalia_Wellnesspace-FachadaB.jpg"
      overviewSubtitle="Una marca que acababa de cambiar, pero que aún no lo sabía comunicar."
      overviewText="Vitalia Wellness Space acababa de hacer una transición importante: de gimnasio a centro de bienestar integral exclusivo para mujeres en La Vega. El espacio había evolucionado, pero su imagen, su contenido y su lenguaje seguían hablando de otro lugar. Las mujeres que buscaban un espacio de bienestar no se sentían reflejadas en lo que veían — y Google tampoco la encontraba como debía."
      servicesList={[
        "Redirección de Estilo Fotográfico",
        "Creación de Embudo de Ventas",
        "Creación y Optimización de GMB",
        "Corrección Técnica SEO",
        "Posicionamiento Local (La Vega)",
        "Manual de Marca",
        "Creación de Contenido",
        "Campañas con Influencers",
        "Definición de Pilares de Contenido",
        "Integración CRM",
      ]}
      conceptWord="IDENTIDAD"
      conceptTitle="El lenguaje de la marca"
      conceptText="Una mujer que busca bienestar no quiere ver una sala de pesas. Trabajamos el estilo fotográfico, el tono de comunicación y los pilares de contenido para que cada pieza publicada proyectara lo que Vitalia realmente es: un espacio de calma, transformación y cuidado exclusivo para ellas. Además, creamos el manual de marca que guía cada decisión visual y comunicacional hacia ese futuro ideal."
      galleryImg1="/proyectos/seo/Slide 16_9 - 85.jpg"
      galleryWord1="CONTENIDO"
      challengeText="El perfil de Google My Business tenía errores técnicos — caracteres en otro idioma — que impedían que el algoritmo indexara el negocio con precisión. Esto, sumado a la falta de coherencia visual y a la ausencia de una estrategia de posicionamiento local, hacía que Vitalia fuera prácticamente invisible para las mujeres que la buscaban en La Vega. Creamos el GMB desde cero, corregimos los errores técnicos y construimos la presencia que el espacio merecía."
      galleryImg2="/proyectos/seo/Slide 16_9 - 97.jpg"
      galleryWord2="EMBUDO"
      resultText="El resultado es una presencia en buscadores completamente optimizada y libre de errores técnicos. Solucionamos el problema de invisibilidad local: ahora Vitalia se posiciona en los primeros lugares de Google y Google Maps en La Vega cuando las clientas buscan bienestar integral. Logramos que su transición de gimnasio a centro exclusivo sea clara y que quienes necesitan sus servicios la encuentren de forma inmediata en su región."
      carouselImages={[
        "/proyectos/seo/Vitalia_Wellnesspace-FachadaB.jpg",
        "/proyectos/seo/Slide 16_9 - 75.jpg",
        "/proyectos/seo/Slide 16_9 - 81.jpg",
        "/proyectos/seo/Slide 16_9 - 85.jpg",
        "/proyectos/seo/Slide 16_9 - 86.jpg",
        "/proyectos/seo/Slide 16_9 - 94.jpg",
        "/proyectos/seo/Slide 16_9 - 97.jpg",
        "/proyectos/seo/Slide 16_9 - 98.jpg",
        "/proyectos/seo/Slide 16_9 - 99.jpg",
        "/proyectos/seo/DSC000582.jpg",
        "/proyectos/seo/DSC00068.jpg",
        "/proyectos/seo/DSC00079.jpg",
        "/proyectos/seo/DSC00085.jpg",
        "/proyectos/seo/DSC00096.jpg",
        "/proyectos/seo/DSC00109.jpg",
        "/proyectos/seo/sDSC00111.jpg",
        "/proyectos/seo/IMG_3255.jpg",
        "/proyectos/seo/IMG_3430.jpg",
      ]}
      nextProject={{
        href: "/trabajos/branding",
        title: "OSY Excavator",
        subtitle: "Branding / Identity",
      }}
    />
  );
}
