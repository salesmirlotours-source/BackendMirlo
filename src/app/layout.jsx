// src/app/layout.jsx

// 1. CAMBIAMOS LAS IMPORTACIONES DIRECTAS POR LOS WRAPPERS
// import Footer from "./components/Layout1/Footer";  <-- BORRAR O COMENTAR
// import Header from "./components/Layout1/Header";  <-- BORRAR O COMENTAR

import HeaderWrapper from "./components/reutilizables/HeaderWrapper"; // <-- NUEVO
import FooterWrapper from "./components/reutilizables/FooterWrapper"; // <-- NUEVO

import "./globals.css";
import { Providers } from "./providers";
import Script from "next/script";

export const metadata = {
  title: "MIRLO TOURS - Turismo de Naturaleza",
  description: "Descubre el mundo con la mirada del mirlo...",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning={true}> 
      <body>
        <Providers>
          <div className="app-container">
            
            {/* 2. USAMOS EL WRAPPER EN LUGAR DEL COMPONENTE DIRECTO */}
            <HeaderWrapper />
            
            <main className="main-content">
              {children}
            </main>
            
            {/* 3. LO MISMO PARA EL FOOTER */}
            <FooterWrapper />
            
          </div>
        </Providers>

        {/* Scripts de Google Translate (SE MANTIENEN IGUAL) */}
        <Script
          id="google-translate-init"
          strategy="afterInteractive"
        >
          {`
            function googleTranslateElementInit() {
              new google.translate.TranslateElement({
                pageLanguage: 'es',
                autoDisplay: false,
                includedLanguages: 'en,es,fr,de',
              }, 'google_translate_element');
            }
          `}
        </Script>
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="afterInteractive"
        />
        <div id="google_translate_element" style={{ display: 'none' }}></div>
      </body>
    </html>
  );
}