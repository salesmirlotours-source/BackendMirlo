"use client";
import styles from "./ToursCatalog.module.css";

export default function TourFilters({ 
  filters = { query: "", country: "", duration: "", price: "", category: "" }, 
  setFilters 
}) {

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (setFilters) {
      setFilters((prev) => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div className={styles.filtersWrapper}>
      
      {/* 1. Fila Superior: Búsqueda */}
      <div className={styles.searchRow}>
        <div className={styles.searchInputContainer}>
          <svg 
            className={styles.searchIcon} 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            name="query"
            placeholder="Busca tours (ej: Selva, Andes...)"
            value={filters.query || ""}
            onChange={handleChange}
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* 2. Fila Inferior: Filtros Específicos */}
      <div className={styles.controlsRow}>
        
        {/* Duración */}
        <div className={styles.controlGroup}>
          <label className={styles.label}>Duración:</label>
          <div className={styles.inputGroup}>
            <input
              type="number"
              name="duration"
              min="0"
              placeholder="0"
              value={filters.duration || ""}
              onChange={handleChange}
              className={styles.numberInput}
            />
            <span className={styles.suffix}>días</span>
          </div>
        </div>

        {/* Precio */}
        <div className={styles.controlGroup}>
          <label className={styles.label}>Precio:</label>
          <div className={styles.inputGroup}>
            <input
              type="number"
              name="price"
              min="0"
              placeholder="0"
              value={filters.price || ""}
              onChange={handleChange}
              className={styles.numberInput}
            />
            <span className={styles.suffix}>dólares</span>
          </div>
        </div>

        {/* País */}
        <div className={styles.controlGroup}>
          <label className={styles.label}>País:</label>
          <div className={styles.selectWrapper}>
            <select
              name="country"
              value={filters.country || ""}
              onChange={handleChange}
              className={styles.selectInput}
            >
              <option value="">Todos los países</option>
              <option value="Ecuador">Ecuador</option>
              <option value="Perú">Perú</option>
              <option value="Costa Rica">Costa Rica</option>
            </select>
          </div>
        </div>

        {/* Tipo */}
        <div className={styles.controlGroup}>
          <label className={styles.label}>Tipo:</label>
          <div className={styles.selectWrapper}>
            <select
              name="category"
              value={filters.category || ""}
              onChange={handleChange}
              className={styles.selectInput}
            >
              <option value="">Seleccione opción</option>
              <option value="Foto Tour">Foto Tour</option>
              <option value="Wildlife">Wildlife</option>
              <option value="Expedición">Expedición</option>
            </select>
          </div>
        </div>

      </div>
    </div>
  );
}