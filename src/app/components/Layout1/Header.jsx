"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import styles from "./Header.module.css";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTheme } from "@/app/providers";

export default function Header() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  // ⭐ DETECTAR SI ESTAMOS EN PÁGINAS CON HEADER TRANSPARENTE
// ⭐ DETECTAR SI ESTAMOS EN PÁGINAS CON HEADER TRANSPARENTE
const transparentRoutes = [
  "/",
  "/content/Home",
  "/content/nosotros",
  "/content/contactanos"
];

const isTransparentPage = 
  transparentRoutes.includes(pathname) || 
  pathname.startsWith("/content/tours"); // Incluye /content/tours y todos sus slugs

  // ⭐ DETECTAR SCROLL (para cambiar el header cuando el usuario baja)
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    if (isTransparentPage) {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [isTransparentPage]);

  const isActive = (path) => {
    if (path === '/content/Home') {
      return pathname === '/content/Home' || pathname === '/';
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  // Cerrar menú al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return "U";
    const names = name.trim().split(" ");
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // ⭐ CLASES DINÁMICAS
  const headerClasses = `
    ${styles.header} 
    ${isTransparentPage ? styles.headerTransparent : ""} 
    ${isTransparentPage && isScrolled ? styles.headerScrolled : ""}
  `.trim();

  return (
    <header className={headerClasses}>
      <div className={styles.container}>
        {/* Logo */}
        <Link href="/content/Home" className={styles.logoLink}>
          <div className={styles.logoContainer}>
            <Image
              src={
                // Modo CLARO → logo horizontal (tanto transparente como con scroll)
                theme === "light" ? "/logoHorizontal.png" :
                // Modo OSCURO → logo negro
                "/mirloNegro.png"
              }
              alt="Mirlo"
              width={150}
              height={50}
              className={styles.logoImage}
              priority
              unoptimized
            />
          </div>
        </Link>

        {/* Navigation */}
        <nav className={styles.nav}>
          <Link 
            href="/content/Home" 
            className={`${styles.navLink} ${isActive('/content/Home') ? styles.active : ''}`}
          >
            Inicio
          </Link>
          
          <Link 
            href="/content/tours" 
            className={`${styles.navLink} ${isActive('/content/tours') ? styles.active : ''}`}
          >
            Tours
          </Link>
          
          <Link 
            href="/content/nosotros" 
            className={`${styles.navLink} ${isActive('/content/nosotros') ? styles.active : ''}`}
          >
            Sobre nosotros
          </Link>
          
          <Link 
            href="/content/contactanos" 
            className={`${styles.navLink} ${isActive('/content/contactanos') ? styles.active : ''}`}
          >
            Contáctanos
          </Link>

          {(user?.role === "admin" || user?.role === "super_admin") && (
            <Link 
              href="/admin" 
              className={`${styles.navLink} ${styles.adminLink} ${isActive('/admin') ? styles.active : ''}`}
            >
              Panel Admin
            </Link>
          )}
        </nav>

        {/* Auth Section */}
        <div className={styles.authSection}>
          {/* Botón de tema claro/oscuro */}
          <button
            onClick={toggleTheme}
            className={styles.themeToggle}
            aria-label={theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
            title={theme === "light" ? "Modo oscuro" : "Modo claro"}
          >
            {theme === "light" ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            )}
          </button>

          <LanguageSwitcher />

          {!session ? (
            <Link href="/content/login" className={styles.loginButton}>
              Inicia Sesión
            </Link>
          ) : (
            <div className={styles.userMenuWrapper} ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={styles.userAvatar}
                aria-label="Menú de usuario"
              >
                <span className={styles.avatarInitials}>
                  {getInitials(user?.name)}
                </span>
              </button>

              {showUserMenu && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownAvatar}>
                      {getInitials(user?.name)}
                    </div>
                    <div className={styles.dropdownInfo}>
                      <p className={styles.dropdownName}>{user?.name}</p>
                      <p className={styles.dropdownEmail}>{user?.email}</p>
                    </div>
                  </div>
                  
                  <div className={styles.dropdownDivider}></div>
                  
                  <Link 
                    href="/content/profile" 
                    className={styles.dropdownItem}
                    onClick={() => setShowUserMenu(false)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Mi Perfil
                  </Link>

                  <Link 
                    href="/content/mis-reservas" 
                    className={styles.dropdownItem}
                    onClick={() => setShowUserMenu(false)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    Mis Reservas
                  </Link>

                  <div className={styles.dropdownDivider}></div>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      signOut({ callbackUrl: "/" });
                    }}
                    className={styles.dropdownItem}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}