import type { Metadata, Viewport } from "next";
import "./globals.css";
import { EditorialShell } from "@/components/layout/EditorialShell";
import { PostHogProvider } from "@/components/PostHogProvider";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.estudiocdigital.com"),
  title: {
    default: "Agencia de marketing digital y diseño para pymes en RD",
    template: "%s | C Digital",
  },
  description:
    "Agencia de marketing digital del Cibao. Diseñamos soluciones para que las pymes de República Dominicana vendan más, ahorren tiempo y digitalicen su negocio.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <Script id="gtm-script" strategy="afterInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-NLPZ3SLZ');
        `}</Script>
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-RYKF36ME89"
        />
        <Script id="google-analytics" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-RYKF36ME89');
        `}</Script>
      </head>
      <body suppressHydrationWarning>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NLPZ3SLZ"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <PostHogProvider>
          <EditorialShell>{children}</EditorialShell>
        </PostHogProvider>
        <Script id="saycrm-chat" strategy="lazyOnload">{`
          (function(d,t) {
            var BASE_URL="https://app.saycrm.net";
            var g=d.createElement(t),s=d.getElementsByTagName(t)[0];
            g.src=BASE_URL+"/packs/js/sdk.js";
            g.async = true;
            s.parentNode.insertBefore(g,s);
            g.onload=function(){
              window.chatwootSDK.run({
                websiteToken: 'e75iseLkG9dC8yZx3h8xox9Y',
                baseUrl: BASE_URL
              })
            }
          })(document,"script");
        `}</Script>
      </body>
    </html>
  );
}
