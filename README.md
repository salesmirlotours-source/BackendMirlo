1. Qué funcionalidades existen hoy (backend + services)
Dominio principal

Basado en BD y modelos: usuarios, tours, fechas/salidas, reservas, comentarios, consultas, guías, galería, secciones informativas e incluye/no incluye.

Roles:

cliente

admin

super_admin
(la diferencia principal es que admin/super_admin pueden usar todos los endpoints /admin/*).

Rutas públicas y de cliente

Auth (/auth/register, /auth/login, /auth/me)

Tours públicos:

GET /tours → listado filtrable por pais

GET /tours/<slug> → detalle de tour + comentarios aprobados

POST /tours/<slug>/consulta → consulta comercial

POST /tours/<tour_id>/comentarios → crear comentario (requiere login)

POST /tours/<tour_id>/reservas → crear pre-reserva (requiere login)

GET /tours/mis-reservas → reservas del usuario logueado

Rutas duplicadas en /reservas (otra forma de crear pre-reserva y listar “mías”), pero en el service.js usarás la versión de /tours.

Rutas de admin

En /admin (si el usuario tiene rol admin o super_admin):

Dashboard resumen: /admin/dashboard/resumen

Upload genérico: /admin/upload

Tours (CRUD): /admin/tours, /admin/tours/:id

Fechas/salidas de tour: /admin/tours/:tour_id/fechas + /admin/fechas/:id

Itinerario: /admin/tours/:tour_id/itinerarios + /admin/itinerarios/:id

Galería: /admin/tours/:tour_id/galeria + /admin/galeria/:id

Secciones (info práctica, políticas): /admin/tours/:tour_id/secciones + /admin/secciones/:id

Incluye / No incluye: /admin/tours/:tour_id/incluye

Guías (CRUD + asignar a tours): /admin/guias, /admin/tours/:tour_id/guias/:guia_id

Reservas (admin):

Listado con filtros: /admin/reservas

Crear desde admin: /admin/reservas (POST)

Listar pre-reservas: /admin/reservas/pre-reservas

Confirmar (pago + estado): /admin/reservas/:id/confirmar

Moderación de comentarios:

Listar: /admin/comentarios?estado=...

Aprobar: /admin/comentarios/:id/aprobar

Rechazar: /admin/comentarios/:id/rechazar

Servicios frontend (src/services/service.js)

Todo eso está envuelto en funciones que ya tienes: loginUser, fetchTours, adminListTours, adminConfirmarReserva, etc. 🤝

2. Épicas y Historias de Usuario (sin saltarme nada)

Las escribo en formato:

HU-X – Como [ROL] quiero [OBJETIVO] para [BENEFICIO]

Y añado referencia a services para que sepas qué usar.

EPIC A – Autenticación, roles y sesión

HU-A1 – Registro de usuario cliente

Como visitante, quiero registrarme con nombre, email y contraseña para poder reservar tours y dejar comentarios.

Aceptación:

Formulario de registro con campos: nombre, apellido, email, teléfono, país, contraseña.

Validaciones básicas en frontend (email válido, contraseña mínima).

Llamar a registerUser(payload) y guardar el access_token que viene en la respuesta.

Después de registrarme, quedar logueado automáticamente y ver mi nombre/rol en el header.

HU-A2 – Login de usuario

Como usuario registrado, quiero iniciar sesión con email y contraseña para acceder a mis reservas y acciones personalizadas.

Aceptación:

Formulario de login con email y password.

Llamar a loginUser(email, password).

Guardar access_token en localStorage (lo hace el service) y cachear user en estado global.

Mensajes de error claros si credenciales incorrectas.

HU-A3 – Logout

Como usuario autenticado, quiero poder cerrar sesión para proteger mi cuenta.

Aceptación:

Botón “Cerrar sesión” visible en el header o menú.

Llamar a logoutUser() (limpia token).

Limpiar estado global de usuario y redirigir a home.

HU-A4 – Obtener usuario actual / proteger rutas

Como frontend, quiero obtener los datos del usuario actual para saber si es cliente o admin y mostrarle las secciones correctas.

Aceptación:

Hook o contexto que llame a getCurrentUser() al cargar, si hay token.

Si la llamada falla con 401, limpiar token y tratar como no autenticado.

Rutas protegidas:

Área “Mis reservas” → requiere rol cliente autenticado.

Panel admin → requiere rol admin o super_admin.

HU-A5 – Diferenciar UI según rol (cliente vs admin)

Como admin, quiero ver el panel administrativo en vez del área cliente.

Aceptación:

Si user.rol ∈ {admin, super_admin} mostrar enlace “Panel admin”.

En área cliente ocultar enlaces de admin.

En admin ocultar cosas de cliente (como “Mis reservas”).

EPIC B – Internacionalización (i18n)

HU-B1 – Selector de idioma global

Como usuario, quiero poder cambiar el idioma de la interfaz para entender mejor los textos.

Aceptación:

Selector (ej. ES / EN) en header fijo.

Uso de i18n (ej. next-i18next) con namespaces: common, home, tours, admin, etc.

Persistir selección (localStorage / cookie) y aplicarla en recarga.

HU-B2 – UI traducida

Como usuario, quiero que botones, labels y mensajes de error estén en mi idioma.

Aceptación:

Todos los textos de interfaz usan t('...').

Formularios de login, registro, filtros, botones “Reservar ahora”, “Ver detalles”, etc., traducidos.

Textos de validación y mensajes de éxito/error también.

HU-B3 – Ajustes de formato según idioma

Como usuario internacional, quiero ver precios, fechas y números formateados según mi idioma.

Aceptación:

Fechas en componentes de tours y reservas usando Intl.DateTimeFormat según idioma actual.

Precios con símbolo y separadores correctos.

Estados (pre_reserva, confirmada, etc.) i18n-friendly (mapeo enum → string traducible).

(El contenido de tours viene en un solo idioma del backend por ahora; esa parte se queda tal cual.)

EPIC C – Landing / Home pública

HU-C1 – Hero principal “Descubre el mundo con la mirada del mirlo”

Como visitante, quiero ver una home visual con el mirlo, un hero y CTA para explorar tours.

Aceptación:

Hero con imagen de naturaleza + ilustración/silueta del mirlo.

Título y subtítulo según el prompt.

Botones: “Ver tours” → /tours, “Iniciar sesión” → /login.

Diseño responsive.

HU-C2 – Sección “Tours destacados”

Como visitante, quiero ver algunos tours destacados para inspirarme.

Aceptación:

Llamar a fetchTours() al cargar home.

Mostrar un subconjunto (ej. primeros 6 según orden_destacado) como TourCard.

TourCard incluye imagen (banner_url), país, duración, nivel de actividad, precio desde, botón “Ver detalles”.

HU-C3 – Sección “Por qué Mirlo Travel”

Como visitante, quiero entender rápidamente el valor de la agencia.

Aceptación:

3–4 bloques con iconos de mirlo/aves/naturaleza.

Textos estáticos traducibles (i18n).

HU-C4 – Sección de testimonios

Como visitante, quiero leer opiniones de otros viajeros.

Aceptación:

Por ahora, testimonios mockeados en frontend (luego podríamos conectarlos a comentarios).

Cards con nombre, foto (avatar), estrellas, texto.

HU-C5 – Footer

Como visitante, quiero encontrar rápidamente contacto, redes y aviso legal.

Aceptación:

Footer con enlaces (Contacto, Términos, Política de privacidad, RRSS).

Compatible con i18n (textos traducibles).

EPIC D – Listado de tours (/tours)

HU-D1 – Ver catálogo de tours

Como visitante, quiero ver todos los tours disponibles en una grilla de tarjetas.

Aceptación:

Llamar a fetchTours({ pais? }).

Mostrar TourCard en grid responsive.

Cada card enlaza a /tours/[slug].

HU-D2 – Filtros de tours

Como visitante, quiero filtrar tours por país, duración, nivel de actividad y rango de precio.

Aceptación:

Filtro por país conectado a backend: fetchTours({ pais }).

Filtros adicionales (duración, precio, nivel) aplicados en frontend sobre el resultado (por ahora el backend no los soporta).

Mostrar recuento de tours filtrados.

HU-D3 – Paginación o scroll infinito

Como visitante, quiero que el listado sea manejable.

Aceptación:

Paginar en frontend (ej. 12 tours por página) o scroll infinito lazy.

Mantener filtros cuando cambio de página.

EPIC E – Detalle de tour (/tours/[slug])

HU-E1 – Ver detalle completo de un tour

Como visitante, quiero ver información detallada de un tour: fotos, descripción, ruta, fechas y precios.

Aceptación:

Llamar a fetchTourBySlug(slug) y obtener { tour, comentarios }.

Hero con foto principal, país, duración, nivel, precio, botón “Reservar ahora”.

Módulo resumen a la derecha o debajo.

HU-E2 – Tabs / secciones de detalle

Como visitante, quiero navegar por secciones sin perderme.

Aceptación:

Tabs: Descripción, Itinerario, Incluye / No incluye, Fechas y cupos, Galería, Comentarios.

Descripción: descripcion_larga + ruta_resumida.

Itinerario: timeline usando tour.itinerarios.

Incluye / No incluye: separar items según tipo de tour.incluye.

Fechas y cupos: tabla usando tour.fechas.

Galería: grid de tour.galeria con lightbox.

Comentarios: lista de comentarios del backend.

HU-E3 – Crear una consulta de información

Como visitante, quiero poder enviar una consulta sin necesidad de registrarme.

Aceptación:

Formulario en la página del tour: nombre, email, teléfono, mensaje.

Llamar a createConsulta(slug, payload).

Mensaje de éxito y feedback de error.

HU-E4 – Pre-reserva desde el detalle del tour

Como usuario autenticado, quiero hacer una pre-reserva seleccionando una fecha y número de personas.

Aceptación:

Botón “Reservar ahora” abre modal / panel.

En el modal:

Selector de FechaTour (lista desde tour.fechas con estado y cupos).

Campo numero_personas.

Comentarios del cliente.

Resumen de precio estimado monto_total.

Llamar a crearPreReserva(tourId, payload) (usa /tours/:tour_id/reservas).

Mostrar pantalla de éxito “Tu pre-reserva ha sido registrada. Un administrador validará el pago.”

HU-E5 – Gestión de comentarios de cliente

Como usuario autenticado, quiero dejar un comentario y calificación sobre el tour.

Aceptación:

Formulario visible solo para usuarios logueados.

Campos: calificación (1–5), comentario texto.

Llamar a crearComentario(tourId, payload).

Mensaje: “Comentario enviado y pendiente de aprobación”.

El listado de comentarios muestra solo los aprobados (ya viene filtrado por backend).

EPIC F – Área de usuario (cliente)

HU-F1 – Ver mis reservas

Como cliente logueado, quiero ver todas mis reservas con estado y detalles básicos.

Aceptación:

Página /mis-reservas.

Llamar a fetchMisReservas() (GET /tours/mis-reservas).

Mostrar lista o tabla con:

Tour (nombre)

Fecha (inicio y fin)

Número de personas

Estado de reserva (pre_reserva, confirmada, etc.)

Estado de pago (pendiente, pagado, etc.)

Mapeo de enums a textos bonitos con i18n.

HU-F2 – Detalle de reserva

Como cliente, quiero ver el detalle de una reserva específica.

Aceptación:

Al hacer clic en una reserva, abrir modal o página con detalle (reutilizando datos del listado + información del tour si hace falta).

Por ahora no hay endpoint específico de detalle, así que se usa lo que trae fetchMisReservas.

HU-F3 – Perfil de usuario

Como cliente, quiero ver mi perfil básico (nombre, email, país).

Aceptación:

Página de perfil que muestra user de getCurrentUser().

Edición de datos no está implementada en backend aún, así que solo lectura.

EPIC G – Panel admin: Dashboard y navegación

HU-G1 – Acceso al panel admin

Como admin, quiero entrar al panel interno solo si tengo los permisos adecuados.

Aceptación:

Ruta /admin protegida: si user.rol no es admin/super_admin → redirigir a login o 403.

Header del panel muestra logo del mirlo en pequeño + nombre de usuario.

HU-G2 – Sidebar de navegación admin

Como admin, quiero una barra lateral con secciones claras.

Secciones: Dashboard, Tours, Reservas, Comentarios, Guías, Configuración.

Aceptación:

Sidebar fijo en desktop, colapsable en móvil.

La sección activa se resalta.

HU-G3 – Dashboard con KPIs

Como admin, quiero ver métricas clave al entrar al panel.

Aceptación:

Llamar a fetchAdminDashboardResumen().

Mostrar tarjetas KPI:

Total tours, total guías, total reservas, comentarios pendientes.

Reservas por estado (gráfico o mini tarjetas).

Reservas por estado de pago.

(Opcional) Listado corto de últimas reservas/comentarios usando adminListReservas y adminListComentarios limitados en frontend.

EPIC H – Panel admin: Gestión de tours

HU-H1 – Listar tours en admin

Como admin, quiero ver todos los tours con opciones de búsqueda.

Aceptación:

Llamar a adminListTours().

Tabla con nombre, país, duración, activo, orden_destacado.

Búsqueda por nombre y país aplicada en frontend.

HU-H2 – Crear un tour

Como admin, quiero crear un nuevo tour con sus datos básicos.

Aceptación:

Formulario con campos: nombre, slug, país, duración, nivel_actividad, precio_pp, moneda, banner_url (o subir imagen), descripción_corta, descripción_larga, ruta_resumida, guia_principal_id, activo, orden_destacado.

Llamar a adminCreateTour(payload).

Si necesito subir imagen, usar uploadFile(file, "tours") y guardar la URL en banner_url.

HU-H3 – Editar un tour

Como admin, quiero actualizar campos de un tour.

Aceptación:

Vista de edición con datos pre-cargados (via adminGetTour(id)).

Guardar cambios con adminUpdateTour(id, payload).

HU-H4 – Desactivar un tour

Como admin, quiero desactivar un tour sin borrarlo físicamente.

Aceptación:

Acción “Desactivar” que llama a adminDeleteTour(id) (marca activo = False).

En el catálogo público solo se muestran tours activo = True.

EPIC I – Panel admin: Fechas / salidas de tour

HU-I1 – Crear fecha de salida

Como admin, quiero añadir fechas disponibles a un tour.

Aceptación:

Sección “Fechas” dentro de edición de tour.

Formulario: fecha_inicio, fecha_fin, cupos_totales, estado, notas.

Llamar a adminCreateFecha(tourId, payload).

HU-I2 – Editar fecha de salida

Como admin, quiero ajustar cupos, fechas o estado de una salida.

Aceptación:

Listar fechas del tour.

Editar y llamar a adminUpdateFecha(fechaId, payload).

HU-I3 – Eliminar fecha de salida

Como admin, quiero eliminar una fecha que ya no se ofrecerá.

Aceptación:

Acción “Eliminar” que llama a adminDeleteFecha(fechaId).

EPIC J – Panel admin: Itinerario

HU-J1 – Crear día de itinerario

Como admin, quiero definir el itinerario día a día.

Aceptación:

Sección “Itinerario” en el tour.

Form: orden_dia, titulo_dia, descripcion_dia.

adminCreateItinerario(tourId, payload).

HU-J2 – Editar día de itinerario

Como admin, quiero modificar la descripción de un día.

Aceptación:

Inline edit o modal.

adminUpdateItinerario(itemId, payload).

HU-J3 – Eliminar día de itinerario

Como admin, quiero borrar un día de itinerario.

Aceptación:

adminDeleteItinerario(itemId).

EPIC K – Panel admin: Galería de fotos

HU-K1 – Agregar imagen a galería de tour

Como admin, quiero subir fotos a la galería de un tour.

Aceptación:

En sección “Galería”: botón “Agregar foto”.

Opción A: subir archivo → usar adminCreateGaleria(tourId, formData) directamente (ya soporta file).

Opción B: primero uploadFile(file, "tours") y luego adminCreateGaleria(tourId, { foto_url, ... }).

Campos: categoría, descripción, orden.

HU-K2 – Eliminar imagen de galería

Como admin, quiero eliminar una foto.

Aceptación:

Acción “Eliminar” sobre cada imagen.

adminDeleteGaleria(itemId).

EPIC L – Panel admin: Secciones informativas (políticas, qué llevar, etc.)

HU-L1 – Crear secciones de información práctica

Como admin, quiero añadir secciones como “Qué llevar”, “Políticas de cancelación”, etc.

Aceptación:

Sección “Info práctica / Políticas” en tour.

Form: tipo (select de SeccionTipo), título, contenido (textarea).

adminCreateSeccion(tourId, payload).

HU-L2 – Editar secciones

Como admin, quiero actualizar el contenido de estas secciones.

Aceptación:

Listado editable.

adminUpdateSeccion(id, payload).

HU-L3 – Eliminar secciones

Como admin, quiero eliminar una sección obsoleta.

Aceptación:

adminDeleteSeccion(id).

EPIC M – Panel admin: Incluye / No incluye

HU-M1 – Crear ítems “Incluye / No incluye”

Como admin, quiero detallar qué incluye y qué no incluye el tour.

Aceptación:

Sección “Incluye / No incluye”.

Formulario: tipo (incluye / no_incluye), descripción, orden.

adminCreateIncluye(tourId, payload).

(No hay endpoints de update/delete aún; lo tratamos como MVP. Si luego quieres, se añaden en backend.)

EPIC N – Panel admin: Guías

HU-N1 – Listar guías

Como admin, quiero ver todos los guías registrados.

Aceptación:

Tabla con nombre, especialidad, idiomas, país_base, activo, foto.

adminListGuias().

HU-N2 – Crear guía

Como admin, quiero registrar un nuevo guía con foto.

Aceptación:

Form con nombre, bio, especialidad, idiomas, país_base, redes_sociales, foto (opcional).

Enviar como form-data a adminCreateGuia(payload|formData) (soporta file).

Foto se guarda en server y se devuelve foto_url.

HU-N3 – Editar guía

Como admin, quiero actualizar datos y foto de un guía.

Aceptación:

Form pre-cargado.

adminUpdateGuia(id, formData|JSON).

HU-N4 – Desactivar guía

Como admin, quiero desactivar un guía.

Aceptación:

adminDeleteGuia(id) (marca activo = False).

HU-N5 – Asociar guía a tour

Como admin, quiero asignar uno o más guías a un tour.

Aceptación:

En edición de tour, sección “Guías asignados”.

Seleccionar guía desde listado de adminListGuias.

adminAddGuiaToTour(tourId, guiaId) y adminRemoveGuiaFromTour(tourId, guiaId).

EPIC O – Panel admin: Reservas

HU-O1 – Listar y filtrar reservas

Como admin, quiero ver todas las reservas con filtros por estado y tour.

Aceptación:

Página “Reservas”.

Filtros: estado_reserva, estado_pago, tour, usuario.

Llamar a adminListReservas(filters).

HU-O2 – Ver pre-reservas pendientes

Como admin, quiero ver rápido todas las pre-reservas que aún no se han confirmado.

Aceptación:

Vista o pestaña “Pre-reservas”.

adminListPreReservas().

HU-O3 – Confirmar reserva y registrar pago

Como admin, quiero confirmar una reserva y registrar el pago.

Aceptación:

Desde listado, acción “Confirmar”.

Modal con campos: metodo_pago_externo, referencia_pago, fecha_pago.

adminConfirmarReserva(reservaId, payload).

Actualizar tabla en pantalla.

HU-O4 – Crear reserva desde admin

Como admin, quiero crear manualmente una reserva (por ejemplo, venta offline).

Aceptación:

Formulario: usuario_id, tour_id, fecha_tour_id, numero_personas, estado_reserva, estado_pago, monto_total, moneda, comentarios.

adminCreateReserva(payload).

EPIC P – Panel admin: Moderación de comentarios

HU-P1 – Revisar y filtrar comentarios

Como admin, quiero ver todos los comentarios y filtrarlos por estado.

Aceptación:

Página “Comentarios”.

Filtros: estado (pendiente, aprobado, rechazado).

adminListComentarios(estado).

HU-P2 – Aprobar comentario

Como admin, quiero aprobar comentarios válidos para que aparezcan en el sitio público.

Aceptación:

Botón “Aprobar”.

adminAprobarComentario(id).

HU-P3 – Rechazar comentario con respuesta

Como admin, quiero rechazar un comentario inapropiado y dejar una respuesta interna.

Aceptación:

Botón “Rechazar” abre modal con campo respuesta_admin.

adminRechazarComentario(id, respuesta_admin).

EPIC Q – UX transversal, errores y estados

HU-Q1 – Feedback visual en formularios

Como usuario, quiero saber cuándo algo está cargando, ha funcionado o ha fallado.

Aceptación:

Spinners en botones mientras llaman a servicios.

Mensajes de éxito/error (toast, alertas).

Manejo general de errores de handleResponse.

HU-Q2 – Manejo de 401/403

Como usuario, quiero ser redirigido adecuadamente si pierdo sesión o no tengo permisos.

Aceptación:

Si una llamada responde 401 → logout y redirigir a login.

Si 403 en admin → mensaje “No autorizado” y redirigir a home.

HU-Q3 – Diseño responsive

Como usuario en móvil, quiero poder usar toda la plataforma cómodamente.

Aceptación:

Home, listado, detalle, área cliente y admin adaptan layout para móvil/tablet.#   m i r l o t o u r s e c F r o n t e n d  
 