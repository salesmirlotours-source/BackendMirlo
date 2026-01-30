// src/app/layout.jsx

import HeaderWrapper from "./components/reutilizables/HeaderWrapper";
import FooterWrapper from "./components/reutilizables/FooterWrapper";

import "./globals.css";
import { Providers } from "./providers";
import Script from "next/script";

export const metadata = {
  title: "MIRLO TOURS - Turismo de Naturaleza",
  description: "Descubre el mundo con la mirada del mirlo...",
  icons: {
    icon: "/mirloTours.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning={true} translate="no"> 
      <head>
        <meta name="google" content="notranslate" />
      </head>
      <body suppressHydrationWarning={true} className="notranslate">
        <Providers>
          <div className="app-container translate" suppressHydrationWarning={true}>
            <HeaderWrapper />
            <main className="main-content" suppressHydrationWarning={true}>
              {children}
            </main>
            <FooterWrapper />
          </div>
        </Providers>

        {/* Contenedor de Google Translate - fuera del flujo de React */}
        <div id="google_translate_element" style={{ display: 'none' }}></div>

        {/* Scripts de Google Translate - cargar al final */}
        <Script
          id="google-translate-init"
          strategy="lazyOnload"
        >
          {`
            function googleTranslateElementInit() {
              if (typeof google !== 'undefined' && google.translate) {
                new google.translate.TranslateElement({
                  pageLanguage: 'es',
                  autoDisplay: false,
                  includedLanguages: 'en,es,fr,de',
                }, 'google_translate_element');
              }
            }
          `}
        </Script>
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}