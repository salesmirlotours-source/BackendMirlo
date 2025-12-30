"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import styles from "./Layout1/Header.module.css";
import { useTheme } from "@/app/providers"; 

const languages = [
  { code: "es", label: "Español", flag: "🇪🇸", loadingText: "Cargando..." },
  { code: "en", label: "English", flag: "🇺🇸", loadingText: "Switching to English..." },
  { code: "fr", label: "Français", flag: "🇫🇷", loadingText: "Passer au Français..." },
  { code: "de", label: "Deutsch", flag: "🇩🇪", loadingText: "Wechsel zu Deutsch..." },
];

export default function LanguageSwitcher() {
  const { theme } = useTheme();
  const [currentLang, setCurrentLang] = useState("es");
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(true); // IMPORTANTE: Empezamos en true para evitar parpadeos
  const [loadingText, setLoadingText] = useState("");
  const wrapperRef = useRef(null);

  useEffect(() => {
    // 1. LEER COOKIE AL INICIO
    const cookies = document.cookie.split(";");
    const langCookie = cookies.find((c) => c.trim().startsWith("googtrans="));
    
    let targetLangCode = "es";
    if (langCookie) {
      targetLangCode = langCookie.split("/").pop();
      if (targetLangCode) setCurrentLang(targetLangCode);
    }

    // 2. LÓGICA DE LOADING INTELIGENTE
    if (targetLangCode && targetLangCode !== 'es') {
      // Si estamos en otro idioma (ej: Inglés), activamos el loading
      const langObj = languages.find(l => l.code === targetLangCode);
      setLoadingText(langObj?.loadingText || "Loading...");
      setIsSwitching(true);

      // 3. ESPERAR A QUE GOOGLE TERMINE
      // Google añade la clase 'translated-ltr' al tag HTML cuando termina
      const checkInterval = setInterval(() => {
        if (document.documentElement.classList.contains('translated-ltr') || 
            document.documentElement.classList.contains('translated-rtl')) {
          clearInterval(checkInterval);
          setIsSwitching(false); // ¡Ya se tradujo! Quitamos loading.
        }
      }, 100);

      // Fallback de seguridad: Si en 4 segundos no detecta nada, quita el loading igual
      setTimeout(() => {
        clearInterval(checkInterval);
        setIsSwitching(false);
      }, 4000);

    } else {
      // Si es español, no necesitamos loading al iniciar
      setIsSwitching(false);
    }

    // Click outside handler
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLanguageChange = (langCode) => {
    if (langCode === currentLang) return;
    
    // Activar pantalla de carga antes del reload
    const targetLang = languages.find(l => l.code === langCode);
    setLoadingText(targetLang?.loadingText || "Loading...");
    setIsSwitching(true);
    setIsOpen(false);

    // Configurar cookie
    const value = `/es/${langCode}`;
    document.cookie = `googtrans=${value}; path=/; domain=${window.location.hostname}`;
    document.cookie = `googtrans=${value}; path=/;`;

    // Recargar
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const activeLang = languages.find(l => l.code === currentLang) || languages[0];

  return (
    <>
      {/* --- OVERLAY DE CARGA --- */}
      {/* Solo se muestra si isSwitching es true */}
      {isSwitching && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingContent}>
            <div className={styles.loadingLogoContainer}>
               <Image
                 src={theme === "dark" ? "/mirloNegro.png" : "/logoVertical.png"}
                 alt="Loading..."
                 width={80}
                 height={80}
                 className={styles.animatePulse}
                 priority // Carga prioritaria para que el logo salga rápido
               />
            </div>
            <div className={styles.spinnerLarge}></div>
            <p className={styles.loadingText}>{loadingText}</p>
          </div>
        </div>
      )}

      {/* --- SELECTOR --- */}
      <div className={styles.langWrapper} ref={wrapperRef}>
        <button 
          className={`${styles.langButton} ${isOpen ? styles.active : ''}`}
          onClick={() => setIsOpen(!isOpen)}
          // Deshabilitar botón si ya estamos cargando
          disabled={isSwitching} 
        >
          <span className={styles.langFlag}>{activeLang.flag}</span>
          <span className={styles.langCode}>{activeLang.code.toUpperCase()}</span>
          <svg 
            className={styles.chevron} 
            width="10" height="6" viewBox="0 0 10 6" fill="none"
            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {isOpen && (
          <div className={styles.langDropdown}>
            {languages.map((lang) => (
              <button
                key={lang.code}
                className={`${styles.langButtonOption} ${currentLang === lang.code ? styles.selected : ''}`}
                onClick={() => handleLanguageChange(lang.code)}
              >
                <span className={styles.optionFlag}>{lang.flag}</span>
                <span className={styles.optionLabel}>{lang.label}</span>
                {currentLang === lang.code && (
                  <span className={styles.checkIcon}>✓</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}