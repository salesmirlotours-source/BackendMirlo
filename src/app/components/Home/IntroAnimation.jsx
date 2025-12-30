"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./IntroAnimation.module.css";

export default function IntroAnimation({ onComplete, variant = "home" }) {
  const [phase, setPhase] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const canvasRef = useRef(null);

  // Efecto de partículas con canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 100;

    // Crear partículas
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 2,
        speedY: (Math.random() - 0.5) * 2,
        opacity: Math.random() * 0.5 + 0.2,
        color: Math.random() > 0.5 ? "#C1A919" : "#ffffff",
      });
    }

    let animationId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, index) => {
        // Mover partícula
        p.x += p.speedX;
        p.y += p.speedY;

        // Rebote en bordes
        if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
        if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;

        // Dibujar partícula
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();

        // Conectar partículas cercanas
        particles.forEach((p2, index2) => {
          if (index === index2) return;
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 100) {
            ctx.beginPath();
            ctx.strokeStyle = "#C1A919";
            ctx.globalAlpha = (100 - distance) / 500;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });
      });

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Seguir mouse para efecto parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Fases de la animación
  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),      // Logo aparece
      setTimeout(() => setPhase(2), 1200),     // Texto aparece
      setTimeout(() => setPhase(3), 2400),     // Efectos extras
      setTimeout(() => setPhase(4), 3600),     // Preparar salida
      setTimeout(() => setPhase(5), 4200),     // Iniciar salida
      setTimeout(() => {
        setIsVisible(false);
        if (onComplete) onComplete();
      }, 5000),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <div className={`${styles.overlay} ${phase >= 5 ? styles.fadeOut : ""}`}>
      {/* Canvas de partículas */}
      <canvas ref={canvasRef} className={styles.particleCanvas} />

      {/* Fondo con gradiente animado */}
      <div
        className={styles.backgroundGradient}
        style={{
          "--mouse-x": `${mousePos.x}%`,
          "--mouse-y": `${mousePos.y}%`,
        }}
      />

      {/* Rayos de luz */}
      <div className={`${styles.lightRays} ${phase >= 1 ? styles.raysVisible : ""}`}>
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className={styles.ray}
            style={{ "--ray-index": i }}
          />
        ))}
      </div>

      {/* Círculos concéntricos pulsantes */}
      <div className={styles.circlesContainer}>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`${styles.circle} ${phase >= 1 ? styles.circleAnimate : ""}`}
            style={{ "--index": i }}
          />
        ))}
      </div>

      {/* Anillo giratorio exterior */}
      <div className={`${styles.spinningRing} ${phase >= 2 ? styles.ringVisible : ""}`}>
        <svg viewBox="0 0 200 200">
          <defs>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C1A919" stopOpacity="1" />
              <stop offset="50%" stopColor="#fff" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#C1A919" stopOpacity="1" />
            </linearGradient>
          </defs>
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="url(#ringGradient)"
            strokeWidth="2"
            strokeDasharray="20 10 5 10"
          />
        </svg>
      </div>

      {/* Contenido principal */}
      <div className={styles.content}>
        {/* Logo mejorado del mirlo */}
        <div
          className={`${styles.logoContainer} ${phase >= 1 ? styles.logoVisible : ""}`}
          style={{
            transform: `translate(${(mousePos.x - 50) * 0.1}px, ${(mousePos.y - 50) * 0.1}px)`,
          }}
        >
          <div className={styles.logoGlow} />
          <div className={styles.logoRipple} />

          {/* SVG del mirlo mejorado */}
          <svg
            className={styles.birdSvg}
            viewBox="0 0 120 120"
            fill="none"
          >
            {/* Resplandor de fondo */}
            <defs>
              <radialGradient id="birdGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#C1A919" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#C1A919" stopOpacity="0" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {/* Círculo de resplandor */}
            <circle cx="60" cy="60" r="55" fill="url(#birdGlow)" />

            {/* Cuerpo del mirlo */}
            <path
              className={styles.birdBody}
              d="M60 25 C35 25 18 48 18 65 C18 88 38 100 60 100 C82 100 102 88 102 65 C102 48 85 25 60 25"
              fill="#C1A919"
              filter="url(#glow)"
            />

            {/* Ala izquierda */}
            <path
              className={styles.birdWingLeft}
              d="M40 55 C22 42 5 55 12 72 C18 85 38 78 48 66 C54 58 48 56 40 55"
              fill="#a08915"
            />

            {/* Ala derecha (nueva) */}
            <path
              className={styles.birdWingRight}
              d="M80 55 C98 42 115 55 108 72 C102 85 82 78 72 66 C66 58 72 56 80 55"
              fill="#a08915"
            />

            {/* Cola */}
            <path
              className={styles.birdTail}
              d="M55 95 L45 115 L60 105 L75 115 L65 95"
              fill="#8a7812"
            />

            {/* Pico */}
            <path
              className={styles.birdBeak}
              d="M60 50 L60 42 L70 52 L60 50 L50 52 L60 42"
              fill="#333"
            />

            {/* Ojos */}
            <ellipse className={styles.birdEye} cx="50" cy="48" rx="6" ry="7" fill="#1a1a1a" />
            <ellipse className={styles.birdEye} cx="70" cy="48" rx="6" ry="7" fill="#1a1a1a" />
            <circle className={styles.birdEyeShine} cx="52" cy="46" r="2.5" fill="#fff" />
            <circle className={styles.birdEyeShine} cx="72" cy="46" r="2.5" fill="#fff" />

            {/* Detalles del plumaje */}
            <path
              className={styles.birdFeathers}
              d="M45 70 Q60 75 75 70"
              stroke="#8a7812"
              strokeWidth="2"
              fill="none"
            />
            <path
              className={styles.birdFeathers}
              d="M48 80 Q60 85 72 80"
              stroke="#8a7812"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>

        {/* Texto animado */}
        <div className={`${styles.textContainer} ${phase >= 2 ? styles.textVisible : ""}`}>
          <div className={styles.titleWrapper}>
            <h1 className={styles.title}>
              {"MIRLO".split("").map((letter, i) => (
                <span
                  key={`m-${i}`}
                  className={styles.letter}
                  style={{ "--letter-index": i }}
                >
                  {letter}
                </span>
              ))}
              <span className={styles.letterSpace}>&nbsp;</span>
              {"TOURS".split("").map((letter, i) => (
                <span
                  key={`t-${i}`}
                  className={styles.letter}
                  style={{ "--letter-index": i + 6 }}
                >
                  {letter}
                </span>
              ))}
            </h1>

            {/* Línea brillante debajo del título */}
            <div className={styles.titleUnderline}>
              <div className={styles.underlineGlow} />
            </div>
          </div>

          <div className={styles.taglineContainer}>
            <span className={styles.taglineDot}>●</span>
            <span className={styles.tagline}>Descubre</span>
            <span className={styles.taglineDot}>●</span>
            <span className={styles.tagline}>Explora</span>
            <span className={styles.taglineDot}>●</span>
            <span className={styles.tagline}>Captura</span>
            <span className={styles.taglineDot}>●</span>
          </div>
        </div>

        {/* Íconos flotantes de naturaleza */}
        <div className={`${styles.floatingIcons} ${phase >= 3 ? styles.iconsVisible : ""}`}>
          <span className={styles.floatingIcon} style={{ "--icon-index": 0 }}>🦅</span>
          <span className={styles.floatingIcon} style={{ "--icon-index": 1 }}>🌿</span>
          <span className={styles.floatingIcon} style={{ "--icon-index": 2 }}>📸</span>
          <span className={styles.floatingIcon} style={{ "--icon-index": 3 }}>🏔️</span>
          <span className={styles.floatingIcon} style={{ "--icon-index": 4 }}>🌺</span>
          <span className={styles.floatingIcon} style={{ "--icon-index": 5 }}>🦜</span>
        </div>
      </div>

      {/* Destellos mejorados */}
      <div className={styles.sparklesContainer}>
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            className={`${styles.sparkle} ${phase >= 2 ? styles.sparkleVisible : ""}`}
            style={{
              "--sparkle-delay": `${Math.random() * 2}s`,
              "--sparkle-x": `${Math.random() * 100}%`,
              "--sparkle-y": `${Math.random() * 100}%`,
              "--sparkle-size": `${Math.random() * 6 + 2}px`,
            }}
          />
        ))}
      </div>

      {/* Barra de carga mejorada */}
      <div className={`${styles.loadingBar} ${phase >= 1 ? styles.loadingActive : ""}`}>
        <div className={styles.loadingProgress}>
          <div className={styles.loadingShine} />
        </div>
        <span className={styles.loadingText}>
          {phase < 2 ? "Preparando tu aventura..." : phase < 4 ? "¡Casi listo!" : "¡Bienvenido!"}
        </span>
      </div>

      {/* Esquinas decorativas */}
      <div className={`${styles.corner} ${styles.cornerTL} ${phase >= 2 ? styles.cornerVisible : ""}`} />
      <div className={`${styles.corner} ${styles.cornerTR} ${phase >= 2 ? styles.cornerVisible : ""}`} />
      <div className={`${styles.corner} ${styles.cornerBL} ${phase >= 2 ? styles.cornerVisible : ""}`} />
      <div className={`${styles.corner} ${styles.cornerBR} ${phase >= 2 ? styles.cornerVisible : ""}`} />
    </div>
  );
}
