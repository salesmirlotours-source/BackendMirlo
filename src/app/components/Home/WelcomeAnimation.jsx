"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./WelcomeAnimation.module.css";

export default function WelcomeAnimation({ userName = "Viajero", onComplete }) {
  const [phase, setPhase] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const canvasRef = useRef(null);

  // Efecto de confeti
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confetti = [];
    const colors = ["#C1A919", "#e6d14a", "#fff", "#a08915", "#ffd700"];

    // Crear confeti
    for (let i = 0; i < 150; i++) {
      confetti.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        size: Math.random() * 8 + 4,
        speedY: Math.random() * 3 + 2,
        speedX: (Math.random() - 0.5) * 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() > 0.5 ? "rect" : "circle",
      });
    }

    let animationId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      confetti.forEach((c) => {
        c.y += c.speedY;
        c.x += c.speedX;
        c.rotation += c.rotationSpeed;

        // Resetear si sale de pantalla
        if (c.y > canvas.height) {
          c.y = -20;
          c.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate((c.rotation * Math.PI) / 180);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.8;

        if (c.shape === "rect") {
          ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, c.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, []);

  // Fases de animación
  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => setPhase(4), 2800),
      setTimeout(() => {
        setIsVisible(false);
        if (onComplete) onComplete();
      }, 3500),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  if (!isVisible) return null;

  // Obtener solo el primer nombre
  const firstName = userName.split(" ")[0];

  return (
    <div className={`${styles.overlay} ${phase >= 4 ? styles.fadeOut : ""}`}>
      <canvas ref={canvasRef} className={styles.confettiCanvas} />

      <div className={styles.backgroundGradient} />

      {/* Círculos de celebración */}
      <div className={styles.celebrationCircles}>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`${styles.celebCircle} ${phase >= 1 ? styles.circleVisible : ""}`}
            style={{ "--circle-index": i }}
          />
        ))}
      </div>

      {/* Contenido principal */}
      <div className={styles.content}>
        {/* Ícono de bienvenida */}
        <div className={`${styles.welcomeIcon} ${phase >= 1 ? styles.iconVisible : ""}`}>
          <div className={styles.iconGlow} />
          <span className={styles.emoji}>🦅</span>
        </div>

        {/* Texto de bienvenida */}
        <div className={`${styles.textContainer} ${phase >= 2 ? styles.textVisible : ""}`}>
          <h1 className={styles.welcomeText}>
            <span className={styles.welcomeWord}>¡Bienvenido</span>
            <span className={styles.userName}>{firstName}!</span>
          </h1>

          <div className={styles.subtitleContainer}>
            <p className={styles.subtitle}>Tu próxima aventura te espera</p>
          </div>
        </div>

        {/* Estrellas decorativas */}
        <div className={`${styles.starsContainer} ${phase >= 3 ? styles.starsVisible : ""}`}>
          {[...Array(8)].map((_, i) => (
            <span
              key={i}
              className={styles.star}
              style={{
                "--star-index": i,
                "--star-x": `${Math.random() * 100}%`,
                "--star-y": `${Math.random() * 100}%`,
              }}
            >
              ✨
            </span>
          ))}
        </div>

        {/* Mensaje motivacional */}
        <div className={`${styles.motivationalMsg} ${phase >= 3 ? styles.msgVisible : ""}`}>
          <span className={styles.msgIcon}>🌿</span>
          <span className={styles.msgText}>Descubre la magia de la naturaleza</span>
          <span className={styles.msgIcon}>📸</span>
        </div>
      </div>

      {/* Partículas doradas */}
      <div className={styles.particlesContainer}>
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className={`${styles.particle} ${phase >= 1 ? styles.particleVisible : ""}`}
            style={{
              "--p-delay": `${Math.random() * 1}s`,
              "--p-x": `${Math.random() * 100}%`,
              "--p-y": `${Math.random() * 100}%`,
              "--p-size": `${Math.random() * 6 + 2}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
