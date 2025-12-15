"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { adminListTours, adminDeleteTour } from "@/app/services/services";
import Swal from "sweetalert2";

export default function AdminToursList() {
  const { data: session, status } = useSession();
  const [tours, setTours] = useState([]);
  const [filteredTours, setFilteredTours] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const fetchToursData = (token) => {
    setLoadingData(true);
    adminListTours(token)
      .then((data) => {
        const list = data.tours || data || [];
        setTours(list);
        setFilteredTours(list); // Inicialmente son iguales
      })
      .catch((error) => {
        console.error(error);
        Swal.fire("Error", "No se pudieron cargar los tours.", "error");
      })
      .finally(() => setLoadingData(false));
  };

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session) {
      router.push("/auth/login");
      return;
    }
    const token = session?.accessToken || session?.user?.accessToken;
    if (token) fetchToursData(token);
  }, [status, session, router]);

  // Filtro en tiempo real (Buscador)
  useEffect(() => {
    const results = tours.filter(tour =>
      tour.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tour.pais.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTours(results);
  }, [searchTerm, tours]);

  const handleDelete = async (id) => {
    const token = session?.accessToken || session?.user?.accessToken;
    if (!token) return;

    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esto.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar'
    });

    if (result.isConfirmed) {
      try {
        await adminDeleteTour(id, token);
        await Swal.fire('Eliminado', 'El tour ha sido eliminado.', 'success');
        fetchToursData(token);
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar el tour.', 'error');
      }
    }
  };

  if (status === "loading" || loadingData) return <div style={{ padding: "40px" }}>Cargando...</div>;

  return (
    <div>
      <h1 style={{ fontSize: "2.5rem", color: "#C1A919", fontFamily: "serif", marginBottom: "30px" }}>
        Gestión de tours
      </h1>

      {/* --- BARRA DE CONTROL --- */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
        
        {/* Buscador */}
        <div style={{ flex: 1, minWidth: "300px", position: "relative" }}>
          <input 
            type="text" 
            placeholder="🔍 Buscar por nombre o país..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%", padding: "12px 15px 12px 40px", borderRadius: "30px",
              border: "1px solid #ccc", fontSize: "1rem"
            }}
          />
        </div>

        {/* Botón Nuevo */}
        <Link href="/admin/tours/new" style={{
          background: "#C1A919", color: "white", padding: "12px 30px", 
          textDecoration: "none", borderRadius: "30px", fontWeight: "bold",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        }}>
          + Nuevo tour
        </Link>
      </div>

      {/* --- TABLA ESTILIZADA --- */}
      <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid #ddd", background: "white" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            {/* Cabecera Dorada */}
            <tr style={{ background: "#C1A919", color: "white", textAlign: "left" }}>
              <th style={thStyle}>Nº</th>
              <th style={thStyle}>Nombre</th>
              <th style={thStyle}>Ubicación</th>
              <th style={thStyle}>Nivel</th>
              <th style={thStyle}>Precio pp</th>
              <th style={thStyle}>Estado</th>
              <th style={thStyle}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredTours.map((tour, index) => (
              <tr key={tour.id} style={{ borderBottom: "1px solid #eee", background: index % 2 === 0 ? "white" : "#fafafa" }}>
                <td style={tdStyle}>{index + 1}</td>
                <td style={{...tdStyle, fontWeight: "bold", color: "#333"}}>{tour.nombre}</td>
                <td style={tdStyle}>{tour.pais}</td>
                <td style={tdStyle}>{tour.nivel_actividad}</td>
                <td style={tdStyle}>${tour.precio_pp}</td>
                <td style={tdStyle}>
                  <span style={{ 
                    padding: "5px 15px", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "bold", color: "white",
                    background: tour.activo ? "#4CAF50" : "#F44336" // Verde o Rojo
                  }}>
                    {tour.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td style={{ padding: "12px", display: "flex", gap: "10px", justifyContent: "center" }}>
                  
                  {/* Botón Ver (Ojo) */}
                  <Link href={`/tours/${tour.slug}`} target="_blank" style={iconBtnStyle("green")} title="Ver en web">
                    👁️
                  </Link>

                  {/* Botón Editar (Lápiz) */}
                  <Link href={`/admin/tours/${tour.id}`} style={iconBtnStyle("orange")} title="Editar">
                    ✏️
                  </Link>

                  {/* Botón Eliminar (Basura) */}
                  <button onClick={() => handleDelete(tour.id)} style={iconBtnStyle("red")} title="Eliminar">
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
            {filteredTours.length === 0 && (
              <tr>
                <td colSpan="7" style={{ padding: "40px", textAlign: "center", color: "#888" }}>
                  No se encontraron tours.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Estilos Reutilizables
const thStyle = { padding: "15px", fontWeight: "bold", fontSize: "1rem", whiteSpace: "nowrap" };
const tdStyle = { padding: "15px", fontSize: "0.95rem", color: "#555" };

const iconBtnStyle = (color) => ({
  background: color === "green" ? "#4CAF50" : color === "orange" ? "#FF9800" : "#F44336",
  color: "white",
  width: "35px", height: "35px",
  borderRadius: "50%",
  display: "flex", alignItems: "center", justifyContent: "center",
  textDecoration: "none", border: "none", cursor: "pointer", fontSize: "1rem"
});