"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import styles from "./Header.module.css";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTheme } from "@/app/providers";
import { fetchToursCategorias } from "@/app/services/services";

export default function Header() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showToursMenu, setShowToursMenu] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const menuRef = useRef(null);
  const toursMenuRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  // Cargar categorías con tours
  useEffect(() => {
    fetchToursCategorias()
      .then(data => setCategorias(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error cargando categorías:", err));
  }, []);

  // DETECTAR SI ESTAMOS EN PÁGINAS CON HEADER TRANSPARENTE
  const transparentRoutes = [
    "/",
    "/content/Home",
    "/content/nosotros",
    "/content/contactanos"
  ];

  const isTransparentPage =
    transparentRoutes.includes(pathname) ||
    pathname.startsWith("/content/tours");

  // DETECTAR SCROLL
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    if (isTransparentPage) {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [isTransparentPage]);

  // Cerrar menú móvil al cambiar de página
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Cerrar menú móvil al hacer scroll
  useEffect(() => {
    const handleScroll = () => {
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mobileMenuOpen]);

  // Bloquear scroll del body cuando el menú está abierto
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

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
      if (toursMenuRef.current && !toursMenuRef.current.contains(event.target)) {
        setShowToursMenu(false);
        setExpandedCategory(null);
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

  // CLASES DINÁMICAS
  const headerClasses = `
    ${styles.header}
    ${isTransparentPage ? styles.headerTransparent : ""}
    ${isTransparentPage && isScrolled ? styles.headerScrolled : ""}
  `.trim();

  return (
    <>
      <header className={headerClasses}>
        <div className={styles.container}>
          {/* Logo */}
          <Link href="/content/Home" className={styles.logoLink}>
            <div className={styles.logoContainer}>
              <Image
                src={theme === "light" ? "/logoHorizontal.png" : "/mirloNegro.png"}
                alt="Mirlo"
                width={150}
                height={50}
                className={styles.logoImage}
                priority
                unoptimized
              />
            </div>
          </Link>

          {/* Navigation - Desktop */}
          <nav className={styles.nav}>
            <Link
              href="/content/Home"
              className={`${styles.navLink} ${isActive('/content/Home') ? styles.active : ''}`}
            >
              Inicio
            </Link>

            {/* Tours con Dropdown */}
            <div className={styles.navDropdownWrapper} ref={toursMenuRef}>
              <button
                className={`${styles.navLink} ${styles.navDropdownTrigger} ${isActive('/content/tours') ? styles.active : ''}`}
                onClick={() => setShowToursMenu(!showToursMenu)}
                onMouseEnter={() => setShowToursMenu(true)}
                style={{ background: 'none', backgroundColor: 'transparent', border: 'none', boxShadow: 'none', outline: 'none', WebkitAppearance: 'none', appearance: 'none' }}
              >
                Tours
                <svg
                  className={`${styles.dropdownChevron} ${showToursMenu ? styles.dropdownChevronOpen : ''}`}
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {showToursMenu && (
                <div
                  className={styles.toursDropdown}
                  onMouseLeave={() => {
                    setShowToursMenu(false);
                    setExpandedCategory(null);
                  }}
                >
                  <Link
                    href="/content/tours"
                    className={styles.toursDropdownAllLink}
                    onClick={() => setShowToursMenu(false)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="10" r="3" />
                      <path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z" />
                    </svg>
                    Ver todos los tours
                  </Link>

                  <div className={styles.toursDropdownDivider} />

                  {categorias.filter(cat => (cat.total_tours || cat.tours?.length || 0) > 0).map((cat) => (
                    <div key={cat.id} className={styles.countrySection}>
                      <button
                        className={`${styles.countryHeader} ${expandedCategory === cat.id ? styles.countryHeaderActive : ''}`}
                        onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
                      >
                        <span className={styles.countryFlag}>
                          {cat.icono === "flag" && cat.nombre === "Ecuador" && "🇪🇨"}
                          {cat.icono === "flag" && cat.nombre === "Colombia" && "🇨🇴"}
                          {cat.icono === "flag" && cat.nombre === "Perú" && "🇵🇪"}
                          {cat.icono === "flag" && cat.nombre === "Bolivia" && "🇧🇴"}
                          {cat.icono === "flag" && cat.nombre === "Argentina" && "🇦🇷"}
                          {cat.icono === "flag" && cat.nombre === "Chile" && "🇨🇱"}
                          {cat.icono === "turtle" && "🐢"}
                          {cat.icono === "bird" && "🦜"}
                          {cat.icono === "camera" && "📷"}
                          {cat.icono === "mountain" && "🏔️"}
                          {cat.icono === "tree" && "🌳"}
                          {!cat.icono && "🌎"}
                        </span>
                        <span className={styles.countryName}>{cat.nombre}</span>
                        <span className={styles.tourCount}>{cat.total_tours || cat.tours?.length || 0}</span>
                        <svg
                          className={`${styles.countryChevron} ${expandedCategory === cat.id ? styles.countryChevronOpen : ''}`}
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>

                      {expandedCategory === cat.id && cat.tours && (
                        <div className={styles.toursList}>
                          {cat.tours.map((tour) => (
                            <Link
                              key={tour.id}
                              href={`/content/tours/${tour.slug}`}
                              className={styles.tourItem}
                              onClick={() => {
                                setShowToursMenu(false);
                                setExpandedCategory(null);
                              }}
                            >
                              <span className={styles.tourName}>{tour.nombre}</span>
                            </Link>
                          ))}
                          <Link
                            href={`/content/tours?categoria=${cat.slug}`}
                            className={styles.viewAllCountryTours}
                            onClick={() => {
                              setShowToursMenu(false);
                              setExpandedCategory(null);
                            }}
                          >
                            Ver todos en {cat.nombre} →
                          </Link>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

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

          {/* Auth Section - Desktop */}
          <div className={styles.authSection}>
            {/* Botón de tema */}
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

          {/* Hamburger Button - Mobile */}
          <button
            className={`${styles.hamburger} ${mobileMenuOpen ? styles.hamburgerOpen : ""}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menú"
          >
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={`${styles.mobileOverlay} ${mobileMenuOpen ? styles.mobileOverlayOpen : ""}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Menu */}
      <div className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuOpen : ""}`}>
        <div className={styles.mobileMenuHeader}>
          <Image
            src={theme === "light" ? "/logoHorizontal.png" : "/mirloNegro.png"}
            alt="Mirlo"
            width={120}
            height={40}
            className={styles.mobileLogoImage}
            unoptimized
          />
          <button
            className={styles.mobileClose}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className={styles.mobileNav}>
          <Link
            href="/content/Home"
            className={`${styles.mobileNavLink} ${isActive('/content/Home') ? styles.mobileNavLinkActive : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            Inicio
          </Link>

          {/* Tours con acordeón en móvil */}
          <div className={styles.mobileToursSection}>
            <button
              className={`${styles.mobileNavLink} ${styles.mobileToursToggle} ${isActive('/content/tours') ? styles.mobileNavLinkActive : ''}`}
              onClick={() => setExpandedCategory(expandedCategory === 'mobile-tours' ? null : 'mobile-tours')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="10" r="3" />
                <path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z" />
              </svg>
              Tours
              <svg
                className={`${styles.mobileChevron} ${expandedCategory === 'mobile-tours' ? styles.mobileChevronOpen : ''}`}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {expandedCategory === 'mobile-tours' && (
              <div className={styles.mobileToursSubmenu}>
                <Link
                  href="/content/tours"
                  className={styles.mobileSubmenuItem}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Ver todos los tours
                </Link>
                {categorias.filter(cat => (cat.total_tours || cat.tours?.length || 0) > 0).map((cat) => (
                  <div key={cat.id} className={styles.mobileCountryGroup}>
                    <div className={styles.mobileCountryLabel}>
                      <span>
                        {cat.icono === "flag" && cat.nombre === "Ecuador" && "🇪🇨"}
                        {cat.icono === "flag" && cat.nombre === "Colombia" && "🇨🇴"}
                        {cat.icono === "flag" && cat.nombre === "Perú" && "🇵🇪"}
                        {cat.icono === "flag" && cat.nombre === "Bolivia" && "🇧🇴"}
                        {cat.icono === "flag" && cat.nombre === "Argentina" && "🇦🇷"}
                        {cat.icono === "flag" && cat.nombre === "Chile" && "🇨🇱"}
                        {cat.icono === "turtle" && "🐢"}
                        {cat.icono === "bird" && "🦜"}
                        {cat.icono === "camera" && "📷"}
                        {cat.icono === "mountain" && "🏔️"}
                        {cat.icono === "tree" && "🌳"}
                        {!cat.icono && "🌎"}
                      </span>
                      {cat.nombre}
                    </div>
                    {cat.tours?.map((tour) => (
                      <Link
                        key={tour.id}
                        href={`/content/tours/${tour.slug}`}
                        className={styles.mobileSubmenuTour}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {tour.nombre}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/content/nosotros"
            className={`${styles.mobileNavLink} ${isActive('/content/nosotros') ? styles.mobileNavLinkActive : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Sobre nosotros
          </Link>

          <Link
            href="/content/contactanos"
            className={`${styles.mobileNavLink} ${isActive('/content/contactanos') ? styles.mobileNavLinkActive : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            Contáctanos
          </Link>

          {(user?.role === "admin" || user?.role === "super_admin") && (
            <Link
              href="/admin"
              className={`${styles.mobileNavLink} ${styles.mobileNavLinkAdmin} ${isActive('/admin') ? styles.mobileNavLinkActive : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              Panel Admin
            </Link>
          )}
        </nav>

        <div className={styles.mobileMenuDivider} />

        {/* Acciones en móvil */}
        <div className={styles.mobileActions}>
          <button
            onClick={() => {
              toggleTheme();
            }}
            className={styles.mobileThemeToggle}
          >
            {theme === "light" ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
                Modo oscuro
              </>
            ) : (
              <>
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
                Modo claro
              </>
            )}
          </button>

          {/* Selector de idiomas en móvil */}
          <div className={styles.mobileLanguage}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <LanguageSwitcher />
          </div>
        </div>

        <div className={styles.mobileMenuDivider} />

        {/* User section en móvil */}
        <div className={styles.mobileUserSection}>
          {!session ? (
            <Link
              href="/content/login"
              className={styles.mobileLoginButton}
              onClick={() => setMobileMenuOpen(false)}
            >
              Iniciar Sesión
            </Link>
          ) : (
            <>
              <div className={styles.mobileUserInfo}>
                <div className={styles.mobileUserAvatar}>
                  {getInitials(user?.name)}
                </div>
                <div className={styles.mobileUserDetails}>
                  <p className={styles.mobileUserName}>{user?.name}</p>
                  <p className={styles.mobileUserEmail}>{user?.email}</p>
                </div>
              </div>

              <div className={styles.mobileUserLinks}>
                <Link
                  href="/content/profile"
                  className={styles.mobileUserLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Mi Perfil
                </Link>
                <Link
                  href="/content/mis-reservas"
                  className={styles.mobileUserLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Mis Reservas
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className={styles.mobileLogoutButton}
                >
                  Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
