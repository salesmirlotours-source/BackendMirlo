// src/app/layout.jsx
import Footer from "./components/Layout1/Footer";
import Header from "./components/Layout1/Header";
import "./globals.css";
import { Providers } from "./providers";
import Script from "next/script";

export const metadata = {
  title: "MIRLO TOURS - Turismo de Naturaleza",
  description: "Descubre el mundo con la mirada del mirlo...",
};

export default function RootLayout({ children }) {
  return (
    // 1. AQUÍ AGREGAMOS suppressHydrationWarning
    <html lang="es" suppressHydrationWarning={true}> 
      <body>
        <Providers>
          <div className="app-container">
            <Header />
            <main className="main-content">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>

        {/* Scripts de Google Translate */}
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