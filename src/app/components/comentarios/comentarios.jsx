"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { crearComentario } from "@/app/services/services";
import Link from "next/link";

export default function TourComentarios({ tourId, comentariosAprobados = [] }) {
  const { data: session, status } = useSession();
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState(5);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState("");

  const token = session?.accessToken || session?.user?.accessToken;
  const isLoggedIn = status === "authenticated" && session;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!comentario.trim()) {
      setError("Por favor escribe un comentario");
      return;
    }

    if (comentario.trim().length < 10) {
      setError("El comentario debe tener al menos 10 caracteres");
      return;
    }

    setEnviando(true);
    setError("");

    try {
      await crearComentario(tourId, {
        comentario: comentario.trim(),
        calificacion: calificacion
      }, token);

      setEnviado(true);
      setComentario("");
      setCalificacion(5);
    } catch (err) {
      console.error(err);
      setError("No se pudo enviar el comentario. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  // Renderizar estrellas interactivas
  const renderStars = (interactive = false) => {
    return (
      <div style={starsContainerStyle}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && setCalificacion(star)}
            disabled={!interactive}
            style={{
              ...starBtnStyle,
              cursor: interactive ? "pointer" : "default",
              color: star <= calificacion ? "#FFD700" : "#ddd",
              transform: star <= calificacion ? "scale(1.1)" : "scale(1)"
            }}
          >
            ★
          </button>
        ))}
        <span style={{ marginLeft: "10px", color: "#666", fontSize: "0.9rem" }}>
          {calificacion === 5 && "¡Excelente!"}
          {calificacion === 4 && "Muy bueno"}
          {calificacion === 3 && "Bueno"}
          {calificacion === 2 && "Regular"}
          {calificacion === 1 && "Malo"}
        </span>
      </div>
    );
  };

  return (
    <section style={sectionStyle}>
      <h2 style={titleStyle}>💬 Opiniones de viajeros</h2>

      {/* ========== FORMULARIO PARA COMENTAR ========== */}
      <div style={formContainerStyle}>
        {/* Si NO está logueado */}
        {!isLoggedIn && (
          <div style={loginPromptStyle}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>🔒</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#333" }}>
              ¿Ya viviste esta experiencia?
            </h3>
            <p style={{ margin: "0 0 20px 0", color: "#666" }}>
              Inicia sesión para compartir tu opinión y ayudar a otros viajeros
            </p>
            <Link href={`/content/login?redirect=/content/tours/${tourId}`} style={loginBtnStyle}>
              Iniciar Sesión
            </Link>
          </div>
        )}

        {/* Si está logueado y YA envió un comentario */}
        {isLoggedIn && enviado && (
          <div style={successMessageStyle}>
            <div style={successIconStyle}>✓</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#2e7d32" }}>
              ¡Gracias por tu opinión!
            </h3>
            <p style={{ margin: 0, color: "#666", fontSize: "0.95rem" }}>
              Tu comentario ha sido enviado y está siendo revisado por nuestro equipo. 
              Aparecerá publicado una vez sea aprobado.
            </p>
            <button 
              onClick={() => setEnviado(false)} 
              style={writeAnotherBtnStyle}
            >
              Escribir otro comentario
            </button>
          </div>
        )}

        {/* Si está logueado y puede comentar */}
        {isLoggedIn && !enviado && (
          <form onSubmit={handleSubmit} style={formStyle}>
            <div style={formHeaderStyle}>
              <div style={userAvatarStyle}>
                {session?.user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: "bold", color: "#333" }}>
                  {session?.user?.name || "Usuario"}
                </p>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#888" }}>
                  Comparte tu experiencia
                </p>
              </div>
            </div>

            {/* Calificación */}
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Tu calificación</label>
              {renderStars(true)}
            </div>

            {/* Comentario */}
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Tu comentario</label>
              <textarea
                value={comentario}
                onChange={(e) => {
                  setComentario(e.target.value);
                  setError("");
                }}
                placeholder="Cuéntanos sobre tu experiencia... ¿Qué fue lo que más te gustó? ¿Lo recomendarías?"
                style={textareaStyle}
                rows={4}
                maxLength={1000}
              />
              <div style={charCountStyle}>
                {comentario.length}/1000 caracteres
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={errorStyle}>
                ⚠️ {error}
              </div>
            )}

            {/* Botón enviar */}
            <button 
              type="submit" 
              disabled={enviando || !comentario.trim()}
              style={{
                ...submitBtnStyle,
                opacity: enviando || !comentario.trim() ? 0.6 : 1,
                cursor: enviando || !comentario.trim() ? "not-allowed" : "pointer"
              }}
            >
              {enviando ? (
                <>⏳ Enviando...</>
              ) : (
                <>📤 Enviar comentario</>
              )}
            </button>

            <p style={disclaimerStyle}>
              🛡️ Tu comentario será revisado antes de publicarse para mantener 
              la calidad de nuestra comunidad.
            </p>
          </form>
        )}
      </div>

      {/* ========== LISTA DE COMENTARIOS APROBADOS ========== */}
      <div style={comentariosListStyle}>
        {comentariosAprobados.length === 0 ? (
          <div style={emptyCommentsStyle}>
            <span style={{ fontSize: "3rem" }}>🌟</span>
            <p>Aún no hay comentarios para este tour.</p>
            <p style={{ fontSize: "0.9rem", color: "#888" }}>
              ¡Sé el primero en compartir tu experiencia!
            </p>
          </div>
        ) : (
          <>
            {/* Resumen de calificaciones */}
            <div style={ratingsSummaryStyle}>
              <div style={avgRatingStyle}>
                <span style={avgNumberStyle}>
                  {(comentariosAprobados.reduce((acc, c) => acc + (c.calificacion || 5), 0) / comentariosAprobados.length).toFixed(1)}
                </span>
                <div>
                  <div style={{ color: "#FFD700", fontSize: "1.2rem" }}>
                    {"★".repeat(Math.round(comentariosAprobados.reduce((acc, c) => acc + (c.calificacion || 5), 0) / comentariosAprobados.length))}
                    {"☆".repeat(5 - Math.round(comentariosAprobados.reduce((acc, c) => acc + (c.calificacion || 5), 0) / comentariosAprobados.length))}
                  </div>
                  <span style={{ color: "#666", fontSize: "0.85rem" }}>
                    {comentariosAprobados.length} opinión{comentariosAprobados.length !== 1 ? "es" : ""}
                  </span>
                </div>
              </div>
            </div>

            {/* Lista de comentarios */}
            {comentariosAprobados.map((c, index) => (
              <div key={c.id || index} style={comentarioCardStyle}>
                <div style={comentarioHeaderStyle}>
                  <div style={comentarioAvatarStyle}>
                    {c.usuario_nombre?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: "bold", color: "#333" }}>
                        {c.usuario_nombre || "Viajero"}
                      </span>
                      <span style={{ color: "#FFD700", fontSize: "0.9rem" }}>
                        {"★".repeat(c.calificacion || 5)}
                        {"☆".repeat(5 - (c.calificacion || 5))}
                      </span>
                    </div>
                    <span style={{ fontSize: "0.8rem", color: "#999" }}>
                      {c.created_at ? new Date(c.created_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      }) : ""}
                    </span>
                  </div>
                </div>
                <p style={comentarioTextStyle}>
                  {c.comentario}
                </p>
                {c.respuesta_admin && (
                  <div style={adminResponseStyle}>
                    <strong>🏢 Respuesta de Mirlo Tours:</strong>
                    <p style={{ margin: "5px 0 0 0" }}>{c.respuesta_admin}</p>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}

// ==========================================
// ESTILOS
// ==========================================

const sectionStyle = {
  maxWidth: "800px",
  margin: "40px auto",
  padding: "0 20px",
};

const titleStyle = {
  fontSize: "1.8rem",
  color: "#333",
  marginBottom: "25px",
  paddingBottom: "15px",
  borderBottom: "2px solid #f0f0f0",
  fontFamily: "serif",
};

const formContainerStyle = {
  marginBottom: "40px",
};

// Login prompt
const loginPromptStyle = {
  textAlign: "center",
  padding: "40px 30px",
  background: "linear-gradient(135deg, #fffaf0 0%, #fff 100%)",
  borderRadius: "16px",
  border: "1px dashed #C1A919",
};

const loginBtnStyle = {
  display: "inline-block",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  padding: "12px 35px",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "bold",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
};

// Success message
const successMessageStyle = {
  textAlign: "center",
  padding: "40px 30px",
  background: "linear-gradient(135deg, #e8f5e9 0%, #fff 100%)",
  borderRadius: "16px",
  border: "1px solid #a5d6a7",
};

const successIconStyle = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  background: "#4CAF50",
  color: "white",
  fontSize: "2rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 15px auto",
};

const writeAnotherBtnStyle = {
  marginTop: "20px",
  padding: "10px 25px",
  background: "transparent",
  color: "#4CAF50",
  border: "1px solid #4CAF50",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "500",
};

// Form
const formStyle = {
  background: "white",
  padding: "30px",
  borderRadius: "16px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  border: "1px solid #f0f0f0",
};

const formHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
  marginBottom: "25px",
  paddingBottom: "20px",
  borderBottom: "1px solid #f0f0f0",
};

const userAvatarStyle = {
  width: "50px",
  height: "50px",
  borderRadius: "50%",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1.3rem",
  fontWeight: "bold",
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontWeight: "600",
  color: "#555",
  fontSize: "0.95rem",
};

const starsContainerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

const starBtnStyle = {
  background: "none",
  border: "none",
  fontSize: "2rem",
  transition: "all 0.2s",
  padding: "0 2px",
};

const textareaStyle = {
  width: "100%",
  padding: "15px",
  borderRadius: "12px",
  border: "1px solid #ddd",
  fontSize: "1rem",
  resize: "vertical",
  fontFamily: "inherit",
  transition: "border-color 0.2s",
  outline: "none",
};

const charCountStyle = {
  textAlign: "right",
  fontSize: "0.8rem",
  color: "#999",
  marginTop: "5px",
};

const errorStyle = {
  background: "#ffebee",
  color: "#c62828",
  padding: "12px 15px",
  borderRadius: "8px",
  marginBottom: "15px",
  fontSize: "0.9rem",
};

const submitBtnStyle = {
  width: "100%",
  padding: "14px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  border: "none",
  borderRadius: "12px",
  fontSize: "1rem",
  fontWeight: "bold",
  transition: "all 0.2s",
};

const disclaimerStyle = {
  textAlign: "center",
  fontSize: "0.8rem",
  color: "#999",
  marginTop: "15px",
  marginBottom: 0,
};

// Comments list
const comentariosListStyle = {
  marginTop: "30px",
};

const emptyCommentsStyle = {
  textAlign: "center",
  padding: "50px 20px",
  background: "#f9f9f9",
  borderRadius: "16px",
  color: "#666",
};

const ratingsSummaryStyle = {
  background: "#fffaf0",
  padding: "20px",
  borderRadius: "12px",
  marginBottom: "25px",
  border: "1px solid #f0e6c8",
};

const avgRatingStyle = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
};

const avgNumberStyle = {
  fontSize: "3rem",
  fontWeight: "bold",
  color: "#C1A919",
};

const comentarioCardStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  marginBottom: "15px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  border: "1px solid #f0f0f0",
};

const comentarioHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  marginBottom: "12px",
};

const comentarioAvatarStyle = {
  width: "45px",
  height: "45px",
  borderRadius: "50%",
  background: "#e0e0e0",
  color: "#666",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1.1rem",
  fontWeight: "bold",
};

const comentarioTextStyle = {
  margin: 0,
  color: "#444",
  lineHeight: "1.6",
  fontSize: "0.95rem",
};

const adminResponseStyle = {
  marginTop: "15px",
  padding: "15px",
  background: "#f8f4e8",
  borderRadius: "8px",
  borderLeft: "3px solid #C1A919",
  fontSize: "0.9rem",
  color: "#555",
};