"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { crearPreReserva } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourReservaForm({ tour }) {
  const { data: session, status } = useSession();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [paso, setPaso] = useState(1); // 1: Selección, 2: Datos personales, 3: Confirmación
  
  // Datos de la reserva
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [numPersonas, setNumPersonas] = useState(1);
  const [comentarios, setComentarios] = useState("");
  
  // Datos personales (editables)
  const [datosPersonales, setDatosPersonales] = useState({
    nombre: "",
    email: "",
    telefono: "",
    emailAlternativo: "",
    usarEmailAlternativo: false,
  });
  
  const [enviando, setEnviando] = useState(false);
  const [reservaExitosa, setReservaExitosa] = useState(null);

  const token = session?.accessToken || session?.user?.accessToken;
  const isLoggedIn = status === "authenticated" && session;

  // Cargar datos del usuario cuando inicia sesión
  useEffect(() => {
    if (session?.user) {
      setDatosPersonales(prev => ({
        ...prev,
        nombre: session.user.name || session.user.nombre || "",
        email: session.user.email || "",
        telefono: session.user.telefono || "",
      }));
    }
  }, [session]);

  // Filtrar solo fechas disponibles
  const fechasDisponibles = (tour.fechas || []).filter(f => {
    const cuposLibres = f.cupos_totales - (f.cupos_ocupados || 0);
    return cuposLibres > 0 && f.estado === "abierta";
  });

  const fechaInfo = fechasDisponibles.find(f => String(f.id) === fechaSeleccionada);
  const cuposDisponibles = fechaInfo ? fechaInfo.cupos_totales - (fechaInfo.cupos_ocupados || 0) : 0;
  const precioTotal = (tour.precio_pp || 0) * numPersonas;

  // Validar paso 1
  const validarPaso1 = () => {
    if (!fechaSeleccionada) {
      Swal.fire("Atención", "Por favor selecciona una fecha de salida", "warning");
      return false;
    }
    if (numPersonas < 1 || numPersonas > cuposDisponibles) {
      Swal.fire("Atención", `Selecciona entre 1 y ${cuposDisponibles} personas`, "warning");
      return false;
    }
    return true;
  };

  // Validar paso 2
  const validarPaso2 = () => {
    if (!datosPersonales.nombre.trim()) {
      Swal.fire("Atención", "Por favor ingresa tu nombre", "warning");
      return false;
    }
    if (!datosPersonales.email.trim()) {
      Swal.fire("Atención", "Por favor ingresa tu email", "warning");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(datosPersonales.email)) {
      Swal.fire("Atención", "Por favor ingresa un email válido", "warning");
      return false;
    }
    if (datosPersonales.usarEmailAlternativo && datosPersonales.emailAlternativo) {
      if (!emailRegex.test(datosPersonales.emailAlternativo)) {
        Swal.fire("Atención", "El email alternativo no es válido", "warning");
        return false;
      }
    }
    return true;
  };

  const siguientePaso = () => {
    if (paso === 1 && validarPaso1()) setPaso(2);
    else if (paso === 2 && validarPaso2()) setPaso(3);
  };

  const pasoAnterior = () => {
    if (paso > 1) setPaso(paso - 1);
  };

  // Confirmar y enviar
  const handleConfirmarReserva = async () => {
    const emailDestino = datosPersonales.usarEmailAlternativo && datosPersonales.emailAlternativo
      ? datosPersonales.emailAlternativo
      : datosPersonales.email;

    const result = await Swal.fire({
      title: '¿Confirmar Pre-Reserva?',
      html: `
        <div style="text-align: left; font-size: 0.95rem;">
          <p><strong>Tour:</strong> ${tour.nombre}</p>
          <p><strong>Fecha:</strong> ${fechaInfo?.fecha_inicio} → ${fechaInfo?.fecha_fin}</p>
          <p><strong>Personas:</strong> ${numPersonas}</p>
          <p><strong>Total:</strong> $${precioTotal} USD</p>
          <hr style="margin: 15px 0;">
          <p><strong>📧 Email de confirmación:</strong><br/>${emailDestino}</p>
          <p style="font-size: 0.85rem; color: #666; margin-top: 15px;">
            Recibirás un correo con los detalles. Nuestro equipo te contactará en 24 horas.
          </p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4CAF50',
      cancelButtonColor: '#6c757d',
      confirmButtonText: '✅ Sí, confirmar',
      cancelButtonText: 'Revisar datos',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    setEnviando(true);

    try {
      const payload = {
        fecha_tour_id: parseInt(fechaSeleccionada),
        numero_personas: numPersonas,
        comentarios_cliente: comentarios.trim() || null,
        monto_total: precioTotal,
        datos_contacto: {
          nombre: datosPersonales.nombre,
          email: emailDestino,
          telefono: datosPersonales.telefono,
          email_alternativo: datosPersonales.usarEmailAlternativo ? datosPersonales.emailAlternativo : null
        }
      };

      console.log("📤 Enviando reserva:", payload);
      const response = await crearPreReserva(tour.id, payload, token);
      console.log("✅ Respuesta:", response);

      setReservaExitosa({
        id: response.reserva?.id || response.id,
        fecha: fechaInfo,
        personas: numPersonas,
        total: precioTotal,
        email: emailDestino
      });

      setFechaSeleccionada("");
      setNumPersonas(1);
      setComentarios("");
      setPaso(1);
      setMostrarForm(false);

    } catch (error) {
      console.error("❌ Error:", error);
      Swal.fire({
        title: "Error",
        text: error.message || "No se pudo procesar tu reserva.",
        icon: "error",
        footer: '<a href="https://wa.me/593999999999">¿Problemas? Contáctanos</a>'
      });
    } finally {
      setEnviando(false);
    }
  };

  // ========== RENDER: ÉXITO ==========
  if (reservaExitosa) {
    return (
      <section id="seccion-reserva" style={sectionStyle}>
        <div style={successContainerStyle}>
          <div style={successIconStyle}>✓</div>
          <h2 style={{ margin: "0 0 10px 0", color: "#2e7d32" }}>¡Pre-reserva enviada!</h2>
          <p style={{ color: "#666", margin: "0 0 20px 0" }}>
            Hemos recibido tu solicitud. Te contactaremos pronto.
          </p>
          
          <div style={resumenBoxStyle}>
            <h4 style={{ margin: "0 0 15px 0", color: "#333" }}>📋 Resumen</h4>
            <div style={resumenRowStyle}><span>Nº Reserva:</span><strong style={{ color: "#C1A919" }}>#{reservaExitosa.id}</strong></div>
            <div style={resumenRowStyle}><span>Tour:</span><strong>{tour.nombre}</strong></div>
            <div style={resumenRowStyle}><span>Fecha:</span><strong>{reservaExitosa.fecha?.fecha_inicio} → {reservaExitosa.fecha?.fecha_fin}</strong></div>
            <div style={resumenRowStyle}><span>Personas:</span><strong>{reservaExitosa.personas}</strong></div>
            <div style={{...resumenRowStyle, borderBottom: "none"}}><span>Total:</span><strong style={{ color: "#C1A919", fontSize: "1.2rem" }}>${reservaExitosa.total} USD</strong></div>
          </div>

          <div style={emailConfirmBoxStyle}>
            <span style={{ fontSize: "1.5rem" }}>📧</span>
            <div>
              <p style={{ margin: 0, fontWeight: "bold" }}>Correo enviado a:</p>
              <p style={{ margin: "5px 0 0", color: "#C1A919" }}>{reservaExitosa.email}</p>
            </div>
          </div>

          <p style={{ fontSize: "0.85rem", color: "#888", marginTop: "15px" }}>
            ¿No recibiste el correo? Revisa spam o contáctanos.
          </p>

          <div style={{ display: "flex", gap: "15px", justifyContent: "center", flexWrap: "wrap", marginTop: "20px" }}>
            <Link href="/content/mis-reservas" style={btnVerReservasStyle}>📋 Ver mis reservas</Link>
            <a href={`https://wa.me/593999999999?text=Hola! Hice la pre-reserva %23${reservaExitosa.id} para ${tour.nombre}`} target="_blank" rel="noopener noreferrer" style={btnWhatsappStyle}>📱 WhatsApp</a>
          </div>

          <button onClick={() => setReservaExitosa(null)} style={btnOtraReservaStyle}>Hacer otra reserva</button>
        </div>
      </section>
    );
  }

  // ========== RENDER: FORMULARIO ==========
  return (
    <section id="seccion-reserva" style={sectionStyle}>
      <div style={containerStyle}>
        
        {/* Header */}
        <div style={headerStyle}>
          <div>
            <h2 style={titleStyle}>🎒 Reserva tu aventura</h2>
            <p style={subtitleStyle}>Asegura tu lugar en este viaje</p>
          </div>
          <div style={precioHeaderStyle}>
            <span style={{ fontSize: "0.9rem", color: "#666" }}>Desde</span>
            <span style={{ fontSize: "2rem", fontWeight: "bold", color: "#C1A919" }}>${tour.precio_pp || 0}</span>
            <span style={{ fontSize: "0.85rem", color: "#888" }}>USD / persona</span>
          </div>
        </div>

        {/* No logueado */}
        {!isLoggedIn && (
          <div style={loginPromptStyle}>
            <span style={{ fontSize: "2.5rem" }}>🔐</span>
            <h3 style={{ margin: "10px 0", color: "#333" }}>Inicia sesión para reservar</h3>
            <p style={{ color: "#666", margin: "0 0 20px 0" }}>Necesitas una cuenta para gestionar tus reservas</p>
            <div style={{ display: "flex", gap: "15px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href={`/auth/login?redirect=/content/tours/${tour.slug}`} style={btnLoginStyle}>Iniciar Sesión</Link>
              <Link href={`/auth/register?redirect=/content/tours/${tour.slug}`} style={btnRegisterStyle}>Crear Cuenta</Link>
            </div>
          </div>
        )}

        {/* Logueado - CTA inicial */}
        {isLoggedIn && !mostrarForm && (
          <div style={ctaContainerStyle}>
            {fechasDisponibles.length === 0 ? (
              <div style={noFechasStyle}>
                <span style={{ fontSize: "2rem" }}>📅</span>
                <p style={{ margin: "10px 0 0", color: "#666" }}>No hay fechas disponibles.</p>
                <a href={`https://wa.me/593999999999?text=Hola! Me interesa ${tour.nombre} pero no veo fechas.`} target="_blank" rel="noopener noreferrer" style={{...btnWhatsappStyle, marginTop: "15px"}}>📱 Consultar</a>
              </div>
            ) : (
              <>
                <p style={{ color: "#555", marginBottom: "20px" }}>
                  ¡Hola <strong>{session?.user?.name || "viajero"}</strong>! Selecciona fecha y personas.
                </p>
                <button onClick={() => setMostrarForm(true)} style={btnReservarStyle}>🗓️ Seleccionar fecha y reservar</button>
                <p style={{ fontSize: "0.8rem", color: "#999", marginTop: "15px" }}>{fechasDisponibles.length} fecha{fechasDisponibles.length !== 1 ? "s" : ""} disponible{fechasDisponibles.length !== 1 ? "s" : ""}</p>
              </>
            )}
          </div>
        )}

        {/* Formulario por pasos */}
        {isLoggedIn && mostrarForm && (
          <div>
            {/* Indicador de pasos */}
            <div style={stepsIndicatorStyle}>
              {[1, 2, 3].map(n => (
                <div key={n} style={{ display: "flex", alignItems: "center" }}>
                  <div style={{...stepStyle, ...(paso >= n ? stepActiveStyle : {})}}>
                    <span style={stepNumStyle}>{n}</span>
                    <span>{n === 1 ? "Fecha" : n === 2 ? "Datos" : "Confirmar"}</span>
                  </div>
                  {n < 3 && <div style={stepLineStyle}></div>}
                </div>
              ))}
            </div>

            {/* PASO 1 */}
            {paso === 1 && (
              <div style={formStyle}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>📅 Fecha de salida *</label>
                  <select value={fechaSeleccionada} onChange={(e) => setFechaSeleccionada(e.target.value)} style={selectStyle}>
                    <option value="">-- Selecciona --</option>
                    {fechasDisponibles.map(f => (
                      <option key={f.id} value={f.id}>{f.fecha_inicio} → {f.fecha_fin} | {f.cupos_totales - (f.cupos_ocupados || 0)} cupos</option>
                    ))}
                  </select>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>👥 Personas *</label>
                  <div style={personasSelectorStyle}>
                    <button type="button" onClick={() => setNumPersonas(Math.max(1, numPersonas - 1))} style={btnPersonasStyle} disabled={numPersonas <= 1}>−</button>
                    <span style={personasNumStyle}>{numPersonas}</span>
                    <button type="button" onClick={() => setNumPersonas(Math.min(cuposDisponibles || 10, numPersonas + 1))} style={btnPersonasStyle} disabled={fechaSeleccionada && numPersonas >= cuposDisponibles}>+</button>
                  </div>
                  {fechaSeleccionada && <small style={{ color: "#888" }}>Máximo {cuposDisponibles}</small>}
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>💬 Comentarios (opcional)</label>
                  <textarea value={comentarios} onChange={(e) => setComentarios(e.target.value)} placeholder="Ej: Somos vegetarianos..." style={textareaStyle} rows={3} maxLength={500} />
                </div>

                {fechaSeleccionada && (
                  <div style={precioResumenStyle}>
                    <div style={precioLineStyle}><span>${tour.precio_pp} × {numPersonas}</span><span>${precioTotal} USD</span></div>
                    <div style={precioTotalLineStyle}><span>Total</span><span>${precioTotal} USD</span></div>
                  </div>
                )}

                <div style={botonesStyle}>
                  <button type="button" onClick={() => setMostrarForm(false)} style={btnCancelarStyle}>Cancelar</button>
                  <button type="button" onClick={siguientePaso} style={btnSubmitStyle}>Continuar →</button>
                </div>
              </div>
            )}

            {/* PASO 2 */}
            {paso === 2 && (
              <div style={formStyle}>
                <p style={{ color: "#666", marginBottom: "20px", textAlign: "center" }}>Confirma tus datos de contacto</p>

                <div style={fieldStyle}>
                  <label style={labelStyle}>👤 Nombre completo *</label>
                  <input type="text" value={datosPersonales.nombre} onChange={(e) => setDatosPersonales({...datosPersonales, nombre: e.target.value})} style={inputStyle} placeholder="Tu nombre" />
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>📧 Email *</label>
                  <input type="email" value={datosPersonales.email} onChange={(e) => setDatosPersonales({...datosPersonales, email: e.target.value})} style={inputStyle} placeholder="tu@email.com" />
                  <small style={{ color: "#888" }}>Aquí enviaremos la confirmación</small>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>📱 Teléfono / WhatsApp</label>
                  <input type="tel" value={datosPersonales.telefono} onChange={(e) => setDatosPersonales({...datosPersonales, telefono: e.target.value})} style={inputStyle} placeholder="+593 999 999 999" />
                </div>

                <div style={checkboxContainerStyle}>
                  <input type="checkbox" id="usarEmailAlt" checked={datosPersonales.usarEmailAlternativo} onChange={(e) => setDatosPersonales({...datosPersonales, usarEmailAlternativo: e.target.checked})} style={{ marginRight: "10px" }} />
                  <label htmlFor="usarEmailAlt" style={{ cursor: "pointer", color: "#555" }}>Enviar confirmación a otro email</label>
                </div>

                {datosPersonales.usarEmailAlternativo && (
                  <div style={{...fieldStyle, marginTop: "15px"}}>
                    <label style={labelStyle}>📧 Email alternativo</label>
                    <input type="email" value={datosPersonales.emailAlternativo} onChange={(e) => setDatosPersonales({...datosPersonales, emailAlternativo: e.target.value})} style={inputStyle} placeholder="otro@email.com" />
                  </div>
                )}

                <div style={botonesStyle}>
                  <button type="button" onClick={pasoAnterior} style={btnCancelarStyle}>← Atrás</button>
                  <button type="button" onClick={siguientePaso} style={btnSubmitStyle}>Revisar →</button>
                </div>
              </div>
            )}

            {/* PASO 3 */}
            {paso === 3 && (
              <div style={formStyle}>
                <h3 style={{ textAlign: "center", color: "#333", marginBottom: "25px" }}>📋 Revisa tu solicitud</h3>

                <div style={confirmacionBoxStyle}>
                  <h4 style={{ margin: "0 0 15px 0", color: "#C1A919" }}>🏔️ Tour</h4>
                  <div style={confirmRowStyle}><span>Tour:</span><strong>{tour.nombre}</strong></div>
                  <div style={confirmRowStyle}><span>Fecha:</span><strong>{fechaInfo?.fecha_inicio} → {fechaInfo?.fecha_fin}</strong></div>
                  <div style={confirmRowStyle}><span>Personas:</span><strong>{numPersonas}</strong></div>
                  <div style={{...confirmRowStyle, borderBottom: "none"}}><span>Total:</span><strong style={{ color: "#C1A919", fontSize: "1.3rem" }}>${precioTotal} USD</strong></div>
                </div>

                <div style={{...confirmacionBoxStyle, marginTop: "20px"}}>
                  <h4 style={{ margin: "0 0 15px 0", color: "#C1A919" }}>👤 Contacto</h4>
                  <div style={confirmRowStyle}><span>Nombre:</span><strong>{datosPersonales.nombre}</strong></div>
                  <div style={confirmRowStyle}><span>Email:</span><strong>{datosPersonales.usarEmailAlternativo && datosPersonales.emailAlternativo ? datosPersonales.emailAlternativo : datosPersonales.email}</strong></div>
                  {datosPersonales.telefono && <div style={{...confirmRowStyle, borderBottom: "none"}}><span>Teléfono:</span><strong>{datosPersonales.telefono}</strong></div>}
                </div>

                {comentarios && (
                  <div style={{...confirmacionBoxStyle, marginTop: "20px", background: "#f9f9f9"}}>
                    <h4 style={{ margin: "0 0 10px 0", color: "#666" }}>💬 Comentarios</h4>
                    <p style={{ margin: 0, color: "#555" }}>{comentarios}</p>
                  </div>
                )}

                <div style={avisoFinalStyle}>
                  <p style={{ margin: 0 }}><strong>📧 Recibirás un correo</strong> con los detalles.</p>
                  <p style={{ margin: "10px 0 0", fontSize: "0.9rem" }}>Te contactaremos en <strong>24 horas</strong> para confirmar.</p>
                </div>

                <div style={botonesStyle}>
                  <button type="button" onClick={pasoAnterior} style={btnCancelarStyle}>← Editar</button>
                  <button type="button" onClick={handleConfirmarReserva} disabled={enviando} style={{...btnConfirmarStyle, opacity: enviando ? 0.7 : 1}}>
                    {enviando ? "⏳ Enviando..." : "✅ Confirmar Pre-Reserva"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ==================== ESTILOS ====================
const sectionStyle = { padding: "60px 20px", background: "linear-gradient(180deg, #fffaf0 0%, #fff 100%)" };
const containerStyle = { maxWidth: "700px", margin: "0 auto", background: "white", borderRadius: "20px", padding: "40px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)", border: "1px solid #f0e6c8" };
const headerStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", paddingBottom: "20px", borderBottom: "2px solid #f0f0f0", flexWrap: "wrap", gap: "20px" };
const titleStyle = { margin: 0, fontSize: "1.6rem", color: "#333", fontFamily: "serif" };
const subtitleStyle = { margin: "5px 0 0", color: "#666", fontSize: "0.95rem" };
const precioHeaderStyle = { textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end" };
const stepsIndicatorStyle = { display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "30px", gap: "5px" };
const stepStyle = { display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", color: "#ccc", fontSize: "0.75rem" };
const stepActiveStyle = { color: "#C1A919" };
const stepNumStyle = { width: "28px", height: "28px", borderRadius: "50%", background: "currentColor", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "0.8rem" };
const stepLineStyle = { width: "40px", height: "2px", background: "#ddd", margin: "0 5px" };
const loginPromptStyle = { textAlign: "center", padding: "30px 20px", background: "#f9f9f9", borderRadius: "15px" };
const btnLoginStyle = { display: "inline-block", padding: "12px 30px", background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", color: "white", borderRadius: "30px", textDecoration: "none", fontWeight: "bold" };
const btnRegisterStyle = { display: "inline-block", padding: "12px 30px", background: "white", color: "#C1A919", border: "2px solid #C1A919", borderRadius: "30px", textDecoration: "none", fontWeight: "bold" };
const ctaContainerStyle = { textAlign: "center", padding: "20px 0" };
const noFechasStyle = { padding: "30px", background: "#f9f9f9", borderRadius: "15px" };
const btnReservarStyle = { padding: "16px 40px", background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", color: "white", border: "none", borderRadius: "30px", fontSize: "1.1rem", fontWeight: "bold", cursor: "pointer", boxShadow: "0 6px 20px rgba(193, 169, 25, 0.4)" };
const formStyle = { marginTop: "20px" };
const fieldStyle = { marginBottom: "25px" };
const labelStyle = { display: "block", marginBottom: "10px", fontWeight: "600", color: "#444", fontSize: "0.95rem" };
const selectStyle = { width: "100%", padding: "14px 16px", borderRadius: "12px", border: "1px solid #ddd", fontSize: "1rem", background: "white", cursor: "pointer" };
const inputStyle = { width: "100%", padding: "14px 16px", borderRadius: "12px", border: "1px solid #ddd", fontSize: "1rem", outline: "none" };
const checkboxContainerStyle = { display: "flex", alignItems: "center", padding: "15px", background: "#f9f9f9", borderRadius: "10px" };
const personasSelectorStyle = { display: "flex", alignItems: "center", gap: "20px" };
const btnPersonasStyle = { width: "45px", height: "45px", borderRadius: "50%", border: "2px solid #C1A919", background: "white", color: "#C1A919", fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
const personasNumStyle = { fontSize: "1.5rem", fontWeight: "bold", color: "#333", minWidth: "50px", textAlign: "center" };
const textareaStyle = { width: "100%", padding: "14px 16px", borderRadius: "12px", border: "1px solid #ddd", fontSize: "1rem", resize: "vertical", fontFamily: "inherit" };
const precioResumenStyle = { background: "#fffaf0", padding: "20px", borderRadius: "12px", marginBottom: "25px", border: "1px solid #f0e6c8" };
const precioLineStyle = { display: "flex", justifyContent: "space-between", marginBottom: "10px", color: "#666" };
const precioTotalLineStyle = { display: "flex", justifyContent: "space-between", paddingTop: "10px", borderTop: "1px dashed #ddd", fontWeight: "bold", fontSize: "1.2rem", color: "#C1A919" };
const botonesStyle = { display: "flex", gap: "15px", justifyContent: "flex-end", marginTop: "25px" };
const btnCancelarStyle = { padding: "14px 25px", background: "#f5f5f5", color: "#666", border: "none", borderRadius: "25px", cursor: "pointer", fontWeight: "500" };
const btnSubmitStyle = { padding: "14px 35px", background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", color: "white", border: "none", borderRadius: "25px", fontSize: "1rem", fontWeight: "bold", cursor: "pointer" };
const btnConfirmarStyle = { padding: "16px 40px", background: "linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)", color: "white", border: "none", borderRadius: "25px", fontSize: "1rem", fontWeight: "bold", cursor: "pointer" };
const confirmacionBoxStyle = { background: "#fffaf0", padding: "20px", borderRadius: "12px", border: "1px solid #f0e6c8" };
const confirmRowStyle = { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f0e6c8" };
const avisoFinalStyle = { background: "#e8f5e9", padding: "20px", borderRadius: "12px", marginTop: "20px", textAlign: "center", border: "1px solid #a5d6a7" };
const successContainerStyle = { maxWidth: "600px", margin: "0 auto", background: "white", borderRadius: "20px", padding: "40px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)", textAlign: "center" };
const successIconStyle = { width: "80px", height: "80px", borderRadius: "50%", background: "linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)", color: "white", fontSize: "2.5rem", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" };
const resumenBoxStyle = { background: "#f9f9f9", padding: "20px", borderRadius: "12px", textAlign: "left" };
const resumenRowStyle = { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #eee" };
const emailConfirmBoxStyle = { display: "flex", alignItems: "center", gap: "15px", background: "#e8f5e9", padding: "20px", borderRadius: "12px", marginTop: "20px", textAlign: "left" };
const btnVerReservasStyle = { display: "inline-block", padding: "12px 25px", background: "#C1A919", color: "white", borderRadius: "25px", textDecoration: "none", fontWeight: "bold" };
const btnWhatsappStyle = { display: "inline-block", padding: "12px 25px", background: "#25D366", color: "white", borderRadius: "25px", textDecoration: "none", fontWeight: "bold" };
const btnOtraReservaStyle = { marginTop: "25px", padding: "10px 25px", background: "transparent", color: "#666", border: "1px solid #ddd", borderRadius: "25px", cursor: "pointer", fontWeight: "500" };