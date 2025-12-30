// src/components/About/WhoWeAreSection.jsx
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import styles from "./WhoWeAreSection.module.css";
import { useTheme } from "@/app/providers";

export default function WhoWeAreSection() {
  const router = useRouter();
  const { theme } = useTheme();

  const handleContactClick = () => {
    Swal.fire({
      icon: "success",
      title: "¡Gracias por tu interés!",
      text: "Te dirigiremos a la sección de contacto para que puedas escribirnos.",
      confirmButtonText: "Continuar",
      confirmButtonColor: "#C1A919",
      showClass: {
        popup: `${styles.swalShow}`, // clase para animación (shake / fade)
      },
      hideClass: {
        popup: `${styles.swalHide}`,
      },
    }).then(() => {
      router.push("/content/contactanos"); // ajusta la ruta si tu página de contacto es otra
    });
  };

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        {/* Columna de texto */}
        <div className={styles.textColumn}>
          <h2 className={styles.title}>
            ¿Quiénes somos?
          </h2>

          <div className={styles.paragraphs}>
            <p className={styles.paragraph}>
              Somos una empresa tour operadora establecida en Ecuador; ofrecemos
              servicios turísticos dentro y fuera del territorio nacional (Sur América),
              con especialización en avistamiento y fotografía de vida silvestre,
              recorridos culturales e históricos y tours de aventura en áreas naturales,
              con experiencias fotográficas y convivencia comunitaria.
            </p>

            <p className={styles.paragraph}>
              Buscamos brindar una experiencia en primera y tercera persona a través
              del uso de audiovisuales como fotografía y video semi profesional. De esta
              manera, nuestros clientes pueden vivir de forma directa las sensaciones
              y emociones de cada aventura, sin la distracción de capturar por su
              cuenta momentos que consideran irrepetibles.
            </p>
          </div>

          <button
            type="button"
            className={styles.ctaButton}
            onClick={handleContactClick}
          >
            Contáctanos
          </button>
        </div>

        {/* Columna del logo */}
        <div className={styles.logoColumn}>
          <div className={styles.logoWrapper}>
            <Image
              src={theme === "dark" ? "/mirloNegro.png" : "/logoVertical.png"}
              alt="Logo Mirlo Tours"
              width={320}
              height={380}
              className={styles.logo}
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
