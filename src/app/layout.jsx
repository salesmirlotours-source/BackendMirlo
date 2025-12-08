// src/app/layout.jsx
import Footer from "./components/Layout1/Footer";
import Header from "./components/Layout1/Header";
import "./globals.css";
import { Providers } from "./providers";


export const metadata = {
  title: "MIRLO TOURS - Turismo de Naturaleza",
  description: "Descubre el mundo con la mirada del mirlo. Tours especializados en naturaleza y observación de aves.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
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
      </body>
    </html>
  );
}