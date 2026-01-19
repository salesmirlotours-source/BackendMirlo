// src/services/service.js

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ======================== HELPERS BÁSICOS ========================

function getTokenFromLocalStorage() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

/**
 * Cabeceras para fetch.
 * - isFormData: si true, no se pone Content-Type para dejar que el navegador lo maneje.
 * - explicitToken: si se pasa, se usa ese (ej. session.accessToken de NextAuth).
 *   Si no, intenta usar el token de localStorage (compatibilidad).
 */
function getHeaders(isFormData = false, explicitToken) {
  const token = explicitToken || getTokenFromLocalStorage();
  const headers = {};

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(res) {
  let data = null;
  try {
    data = await res.json();
  } catch (_) {
    // puede ser vacío
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.detail || data.error)) ||
      `Error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// ======================== AUTH ========================

export async function registerUser(payload) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Nota: si usas NextAuth con CredentialsProvider,
 * probablemente ya no llames a esta función directamente desde el frontend,
 * sino desde el authorize() de NextAuth.
 */
export async function loginUser(email, password) {
  const res = await fetch(`${API_URL}/content/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await handleResponse(res);

  // guarda el token si viene (fallback localStorage)
  if (typeof window !== "undefined" && data.access_token) {
    localStorage.setItem("token", data.access_token);
  }
  return data;
}

export function logoutUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
  }
}
// En tu archivo services.js, agrega esta función:

export async function adminDeleteIncluye(itemId, token) {
  const res = await fetch(`${API_URL}/admin/incluye/${itemId}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
  });
  return handleResponse(res);
}

/**
 * Obtiene el usuario actual a partir del token.
 * - token: opcional, por ejemplo session.accessToken de NextAuth
 */
export async function getCurrentUser(token) {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== UPLOAD ========================

/**
 * Sube un archivo al backend.
 * - file: File
 * - folder: string opcional
 * - token: opcional (session.accessToken)
 */
export async function uploadFile(file, folder, token) {
  const formData = new FormData();
  formData.append("file", file);
  if (folder) {
    formData.append("folder", folder);
  }

  const res = await fetch(`${API_URL}/admin/upload`, {
    method: "POST",
    headers: getHeaders(true, token),
    body: formData,
  });

  return handleResponse(res); // { message, url }
}

// ======================== TOURS PÚBLICOS ========================

export async function fetchTours(params = {}) {
  const url = new URL(`${API_URL}/tours`);

  if (params.pais) {
    url.searchParams.set("pais", params.pais);
  }

  const res = await fetch(url.toString(), {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(res);
}

/**
 * Obtiene las categorías con sus tours para el menú de navegación
 * Usa el endpoint /tours/categorias
 */
export async function fetchToursCategorias() {
  const res = await fetch(`${API_URL}/tours/categorias`, {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(res);
}

/**
 * Obtiene detalle de una categoría por slug
 */
export async function fetchCategoriaBySlug(slug) {
  const res = await fetch(`${API_URL}/tours/categorias/${slug}`, {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(res);
}

export async function fetchTourBySlug(slug) {
  const res = await fetch(`${API_URL}/tours/${slug}`, {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(res); // { tour, comentarios }
}




// ======================== COMENTARIOS (CLIENTE) ========================

/**
 * Crea un comentario para un tour.
 * - tourId: ID del tour
 * - payload: { comentario, calificacion }
 * - token: opcional (session.accessToken)
 */
export async function crearComentario(tourId, payload, token) {
  const res = await fetch(`${API_URL}/tours/${tourId}/comentarios`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// ======================== RESERVAS (CLIENTE) ========================

/**
 * Crea una pre-reserva de tour.
 * - tourId
 * - payload: { fecha_tour_id, numero_personas, ... }
 * - token: opcional (session.accessToken)
 */
export async function crearPreReserva(tourId, payload, token) {
  const res = await fetch(`${API_URL}/tours/${tourId}/reservas`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Lista las reservas del usuario actual.
 * - token: opcional (session.accessToken)
 */
export async function fetchMisReservas(token) {
  const res = await fetch(`${API_URL}/tours/mis-reservas`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: DASHBOARD ========================

/**
 * Resumen de dashboard admin.
 * - token: opcional (session.accessToken)
 */
export async function fetchAdminDashboardResumen(token) {
  const res = await fetch(`${API_URL}/admin/dashboard/resumen`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: TOURS ========================

export async function adminListTours(token) {
  const res = await fetch(`${API_URL}/admin/tours`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminGetTour(id, token) {
  const res = await fetch(`${API_URL}/admin/tours/${id}`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminCreateTour(payload, token) {
  const res = await fetch(`${API_URL}/admin/tours`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminUpdateTour(id, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${id}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminDeleteTour(id, token) {
  const res = await fetch(`${API_URL}/admin/tours/${id}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * Elimina un tour PERMANENTEMENTE (hard delete con cascade)
 * Borra: fechas, itinerarios, galería, incluye, secciones, ubicaciones, asignaciones de guías
 */
export async function adminDeleteTourPermanente(id, token) {
  const res = await fetch(`${API_URL}/admin/tours/${id}/permanente`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: FECHAS ========================

export async function adminCreateFecha(tourId, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/fechas`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminUpdateFecha(fechaId, payload, token) {
  const res = await fetch(`${API_URL}/admin/fechas/${fechaId}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminDeleteFecha(fechaId, token) {
  const res = await fetch(`${API_URL}/admin/fechas/${fechaId}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: ITINERARIO ========================

export async function adminCreateItinerario(tourId, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/itinerarios`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminUpdateItinerario(itemId, payload, token) {
  const res = await fetch(`${API_URL}/admin/itinerarios/${itemId}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminDeleteItinerario(itemId, token) {
  const res = await fetch(`${API_URL}/admin/itinerarios/${itemId}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: GALERÍA ========================

/**
 * Crea entrada de galería para un tour.
 * payload: { foto_url, categoria, descripcion, orden }
 * token: opcional
 */
export async function adminCreateGaleria(tourId, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/galeria`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminDeleteGaleria(itemId, token) {
  const res = await fetch(`${API_URL}/admin/galeria/${itemId}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: SECCIONES ========================

export async function adminCreateSeccion(tourId, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/secciones`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminUpdateSeccion(itemId, payload, token) {
  const res = await fetch(`${API_URL}/admin/secciones/${itemId}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminDeleteSeccion(itemId, token) {
  const res = await fetch(`${API_URL}/admin/secciones/${itemId}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// ======================== ADMIN: INCLUYE / NO INCLUYE ========================

/**
 * payload: { tipo: "incluye" | "no_incluye", descripcion, orden? }
 */
export async function adminCreateIncluye(tourId, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/incluye`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Editar un ítem de incluye/no_incluye
 * payload: { tipo?, descripcion?, orden? }
 */
export async function adminUpdateIncluye(itemId, payload, token) {
  const res = await fetch(`${API_URL}/admin/incluye/${itemId}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// ======================== ADMIN: CATEGORÍAS ========================

/**
 * Lista todas las categorías (activas e inactivas)
 */
export async function adminListCategorias(token) {
  const res = await fetch(`${API_URL}/admin/categorias`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * Crear una nueva categoría
 * payload: { nombre, slug, descripcion?, imagen_url?, icono?, orden? }
 */
export async function adminCreateCategoria(payload, token) {
  const res = await fetch(`${API_URL}/admin/categorias`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Editar una categoría existente
 */
export async function adminUpdateCategoria(id, payload, token) {
  const res = await fetch(`${API_URL}/admin/categorias/${id}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Eliminar una categoría
 */
export async function adminDeleteCategoria(id, token) {
  const res = await fetch(`${API_URL}/admin/categorias/${id}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * Asignar categoría a un tour
 * payload: { categoria_id: number }
 */
export async function adminAsignarCategoriaTour(tourId, categoriaId, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/categoria`, {
    method: "PATCH",
    headers: getHeaders(false, token),
    body: JSON.stringify({ categoria_id: categoriaId }),
  });
  return handleResponse(res);
}

// ======================== ADMIN: GUÍAS ========================

export async function adminListGuias(token) {
  const res = await fetch(`${API_URL}/admin/guias`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * payload debe incluir foto_url con la URL devuelta por /admin/upload
 */
export async function adminCreateGuia(payload, token) {
  const res = await fetch(`${API_URL}/admin/guias`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminUpdateGuia(id, payload, token) {
  const res = await fetch(`${API_URL}/admin/guias/${id}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminDeleteGuia(id, token) {
  const res = await fetch(`${API_URL}/admin/guias/${id}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminAddGuiaToTour(tourId, guiaId, token) {
  const res = await fetch(
    `${API_URL}/admin/tours/${tourId}/guias/${guiaId}`,
    {
      method: "POST",
      headers: getHeaders(false, token),
    }
  );
  return handleResponse(res);
}

export async function adminRemoveGuiaFromTour(tourId, guiaId, token) {
  const res = await fetch(
    `${API_URL}/admin/tours/${tourId}/guias/${guiaId}`,
    {
      method: "DELETE",
      headers: getHeaders(false, token),
    }
  );
  return handleResponse(res);
}

// ======================== ADMIN: RESERVAS ========================

export async function adminListReservas(filters = {}, token) {
  const url = new URL(`${API_URL}/admin/reservas`);

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const res = await fetch(url.toString(), {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminCreateReserva(payload, token) {
  const res = await fetch(`${API_URL}/admin/reservas`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function adminListPreReservas(token) {
  const res = await fetch(`${API_URL}/admin/reservas/pre-reservas`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * payload: { metodo_pago_externo, referencia_pago, fecha_pago }
 */
export async function adminConfirmarReserva(reservaId, payload = {}, token) {
  const res = await fetch(
    `${API_URL}/admin/reservas/${reservaId}/confirmar`,
    {
      method: "PATCH",
      headers: getHeaders(false, token),
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
}

// ======================== ADMIN: COMENTARIOS ========================

export async function adminListComentarios(estado, token) {
  const url = new URL(`${API_URL}/admin/comentarios`);
  if (estado) {
    url.searchParams.set("estado", estado);
  }

  const res = await fetch(url.toString(), {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminAprobarComentario(id, token) {
  const res = await fetch(
    `${API_URL}/admin/comentarios/${id}/aprobar`,
    {
      method: "PATCH",
      headers: getHeaders(false, token),
    }
  );
  return handleResponse(res);
}

export async function adminRechazarComentario(id, respuesta_admin, token) {
  const res = await fetch(
    `${API_URL}/admin/comentarios/${id}/rechazar`,
    {
      method: "PATCH",
      headers: getHeaders(false, token),
      body: JSON.stringify({ respuesta_admin }),
    }
  );
  return handleResponse(res);
}

/**
 * Elimina un comentario permanentemente (admin)
 * @param {number} id - ID del comentario
 * @param {string} token - Token de autenticación
 */
export async function adminDeleteComentario(id, token) {
  const res = await fetch(`${API_URL}/admin/comentarios/${id}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}


// ======================== ADMIN: USUARIOS ========================

export async function adminListUsers(token) {
  const res = await fetch(`${API_URL}/admin/usuarios`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminGetReserva(id, token) {
  const res = await fetch(`${API_URL}/admin/reservas/${id}`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

export async function adminUpdateReserva(id, payload, token) {
  const res = await fetch(`${API_URL}/admin/reservas/${id}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// Obtener detalle de una reserva específica (cliente)
export async function fetchMiReserva(reservaId, token) {
  const res = await fetch(`${API_URL}/reservas/${reservaId}`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * Obtiene las estadísticas del perfil del usuario actual
 * @param {string} token - Token de autenticación
 */
export async function fetchMisEstadisticas(token) {
  const res = await fetch(`${API_URL}/tours/mi-perfil/estadisticas`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

// =====================================================
// AGREGAR A services.js
// =====================================================

/**
 * Enviar consulta desde el formulario de contacto de un tour
 * @param {string} slug - Slug del tour
 * @param {object} data - { nombre, email, telefono, mensaje }
 */
export async function createConsulta(slug, data) {
  const response = await fetch(`${API_URL}/tours/${slug}/consulta`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Error al enviar la consulta");
  }

  return response.json();
}

// ======================== UBICACIONES (PÚBLICO) ========================

/**
 * Obtiene las ubicaciones de un tour para el mapa (público)
 * @param {string} slug - Slug del tour
 */
export async function fetchTourUbicaciones(slug) {
  const res = await fetch(`${API_URL}/tours/${slug}/ubicaciones`, {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(res);
}

// ======================== ADMIN: UBICACIONES ========================

/**
 * Lista las ubicaciones de un tour (admin)
 */
export async function adminListUbicaciones(tourId, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/ubicaciones`, {
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * Crea una ubicación para un tour
 * payload: { nombre, pais?, provincia?, ciudad?, descripcion?, latitud?, longitud?, orden?, dia_inicio?, dia_fin?, tipo_ubicacion?, imagen_url? }
 */
export async function adminCreateUbicacion(tourId, payload, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/ubicaciones`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Crea múltiples ubicaciones de una vez (batch)
 * payload: { ubicaciones: [...] }
 */
export async function adminCreateUbicacionesBatch(tourId, ubicaciones, token) {
  const res = await fetch(`${API_URL}/admin/tours/${tourId}/ubicaciones/batch`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify({ ubicaciones }),
  });
  return handleResponse(res);
}

/**
 * Actualiza una ubicación
 */
export async function adminUpdateUbicacion(ubicacionId, payload, token) {
  const res = await fetch(`${API_URL}/admin/ubicaciones/${ubicacionId}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

/**
 * Elimina una ubicación
 */
export async function adminDeleteUbicacion(ubicacionId, token) {
  const res = await fetch(`${API_URL}/admin/ubicaciones/${ubicacionId}`, {
    method: "DELETE",
    headers: getHeaders(false, token),
  });
  return handleResponse(res);
}

/**
 * Reordena las ubicaciones
 * orden: array de IDs en el orden deseado [3, 1, 2, 5, 4]
 */
export async function adminReorderUbicaciones(orden, token) {
  const res = await fetch(`${API_URL}/admin/ubicaciones/reorder`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify({ orden }),
  });
  return handleResponse(res);
}

/**
 * Actualiza descripción de un item de galería
 */
export async function adminUpdateGaleria(itemId, payload, token) {
  const res = await fetch(`${API_URL}/admin/galeria/${itemId}`, {
    method: "PUT",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// ======================== COMENTARIOS (PÚBLICO) ========================

/**
 * Crear un comentario/reseña para un tour (usuario logueado)
 * @param {number} tourId - ID del tour
 * @param {object} payload - { comentario: string, calificacion: number (1-5) }
 * @param {string} token - Token de autenticación
 */
export async function createComentario(tourId, payload, token) {
  const res = await fetch(`${API_URL}/tours/${tourId}/comentarios`, {
    method: "POST",
    headers: getHeaders(false, token),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}