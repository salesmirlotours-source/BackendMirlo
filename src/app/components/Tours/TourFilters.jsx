"use client";

// Mapeo de emojis por país
const countryEmojis = {
  "Ecuador": "🇪🇨",
  "Brasil": "🇧🇷",
  "Perú": "🇵🇪",
  "Peru": "🇵🇪",
  "Costa Rica": "🇨🇷",
  "Colombia": "🇨🇴",
  "Argentina": "🇦🇷",
  "Chile": "🇨🇱",
  "Bolivia": "🇧🇴",
  "Venezuela": "🇻🇪",
  "México": "🇲🇽",
  "Mexico": "🇲🇽",
  "Panamá": "🇵🇦",
  "Panama": "🇵🇦",
};

// Mapeo de emojis por categoría
const categoryEmojis = {
  "Foto Tour": "📸",
  "Wildlife": "🦜",
  "Expedición": "🏔️",
  "Expedicion": "🏔️",
  "Aventura": "🚣",
  "Naturaleza": "🌿",
  "Aviturismo": "🐦",
  "Fotografía": "📷",
  "Fotografia": "📷",
  "Ecoturismo": "🌱",
  "Cultural": "🏛️",
  "Trekking": "🥾",
  "Observación de Aves": "🐦",
};

export default function TourFilters({
  filters = { query: "", country: "", duration: "", price: "", category: "" },
  setFilters,
  filterOptions = { countries: [], categories: [] }
}) {

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (setFilters) {
      setFilters((prev) => ({ ...prev, [name]: value }));
    }
  };

  const clearFilters = () => {
    setFilters({ query: "", country: "", duration: "", price: "", category: "" });
  };

  const hasFilters = filters.query || filters.country || filters.duration || filters.price || filters.category;

  // Obtener emoji para país
  const getCountryEmoji = (country) => countryEmojis[country] || "🌍";

  // Obtener emoji para categoría
  const getCategoryEmoji = (category) => categoryEmojis[category] || "🎯";

  return (
    <div style={{
      backgroundColor: "var(--background-card)",
      borderRadius: "16px",
      padding: "30px",
      marginBottom: "50px",
      boxShadow: "var(--shadow-md)",
      border: "1px solid var(--border-color)",
    }}>

      {/* Búsqueda */}
      <div style={{ marginBottom: "25px" }}>
        <div style={{
          position: "relative",
          maxWidth: "100%",
        }}>
          <svg
            style={{
              position: "absolute",
              left: "18px",
              top: "50%",
              transform: "translateY(-50%)",
              width: "20px",
              height: "20px",
              color: "var(--text-muted)",
            }}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            name="query"
            placeholder="🔍 Busca por nombre, destino, actividad..."
            value={filters.query || ""}
            onChange={handleChange}
            style={{
              width: "100%",
              padding: "16px 20px 16px 50px",
              border: "2px solid var(--border-color)",
              borderRadius: "12px",
              fontSize: "1rem",
              backgroundColor: "var(--background-input)",
              color: "var(--text-main)",
              transition: "all 0.3s ease",
              outline: "none",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--primary-gold)";
              e.target.style.boxShadow = "0 0 0 3px rgba(193, 169, 25, 0.15)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--border-color)";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>
      </div>

      {/* Filtros en grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        alignItems: "end",
      }}>

        {/* Duración */}
        <div>
          <label style={{
            display: "block",
            fontSize: "0.85rem",
            fontWeight: "600",
            color: "var(--text-secondary)",
            marginBottom: "8px",
          }}>
            📅 Duración mínima
          </label>
          <div style={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "var(--background-input)",
            border: "2px solid var(--border-color)",
            borderRadius: "10px",
            padding: "12px 15px",
            transition: "border 0.3s",
          }}>
            <input
              type="number"
              name="duration"
              min="0"
              placeholder="0"
              value={filters.duration || ""}
              onChange={handleChange}
              style={{
                border: "none",
                background: "transparent",
                color: "var(--text-main)",
                width: "60px",
                fontSize: "1rem",
                outline: "none",
                textAlign: "center",
              }}
            />
            <span style={{ color: "var(--text-light)", fontSize: "0.9rem", marginLeft: "5px" }}>días</span>
          </div>
        </div>

        {/* Precio */}
        <div>
          <label style={{
            display: "block",
            fontSize: "0.85rem",
            fontWeight: "600",
            color: "var(--text-secondary)",
            marginBottom: "8px",
          }}>
            💰 Precio máximo
          </label>
          <div style={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "var(--background-input)",
            border: "2px solid var(--border-color)",
            borderRadius: "10px",
            padding: "12px 15px",
          }}>
            <span style={{ color: "var(--text-light)", fontSize: "0.9rem", marginRight: "5px" }}>$</span>
            <input
              type="number"
              name="price"
              min="0"
              placeholder="0"
              value={filters.price || ""}
              onChange={handleChange}
              style={{
                border: "none",
                background: "transparent",
                color: "var(--text-main)",
                width: "80px",
                fontSize: "1rem",
                outline: "none",
                textAlign: "center",
              }}
            />
            <span style={{ color: "var(--text-light)", fontSize: "0.9rem", marginLeft: "5px" }}>USD</span>
          </div>
        </div>

        {/* País - Dinámico */}
        <div>
          <label style={{
            display: "block",
            fontSize: "0.85rem",
            fontWeight: "600",
            color: "var(--text-secondary)",
            marginBottom: "8px",
          }}>
            📍 País
          </label>
          <select
            name="country"
            value={filters.country || ""}
            onChange={handleChange}
            style={{
              width: "100%",
              padding: "14px 15px",
              border: "2px solid var(--border-color)",
              borderRadius: "10px",
              fontSize: "0.95rem",
              backgroundColor: "var(--background-input)",
              color: "var(--text-main)",
              cursor: "pointer",
              outline: "none",
              appearance: "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23808080' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 15px center",
            }}
          >
            <option value="">Todos los países</option>
            {filterOptions.countries.map((country) => (
              <option key={country} value={country}>
                {getCountryEmoji(country)} {country}
              </option>
            ))}
          </select>
        </div>

        {/* Tipo - Dinámico */}
        <div>
          <label style={{
            display: "block",
            fontSize: "0.85rem",
            fontWeight: "600",
            color: "var(--text-secondary)",
            marginBottom: "8px",
          }}>
            🎯 Tipo de tour
          </label>
          <select
            name="category"
            value={filters.category || ""}
            onChange={handleChange}
            style={{
              width: "100%",
              padding: "14px 15px",
              border: "2px solid var(--border-color)",
              borderRadius: "10px",
              fontSize: "0.95rem",
              backgroundColor: "var(--background-input)",
              color: "var(--text-main)",
              cursor: "pointer",
              outline: "none",
              appearance: "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23808080' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 15px center",
            }}
          >
            <option value="">Todos los tipos</option>
            {filterOptions.categories.map((category) => (
              <option key={category} value={category}>
                {getCategoryEmoji(category)} {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Botón limpiar */}
      {hasFilters && (
        <div style={{ marginTop: "20px", textAlign: "right" }}>
          <button
            onClick={clearFilters}
            style={{
              background: "none",
              border: "none",
              color: "var(--primary-gold)",
              fontSize: "0.9rem",
              cursor: "pointer",
              fontWeight: "600",
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            ✕ Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
