import PageHero from "@/app/components/reutilizables/PageHero";

export default function ToursPage() {
  return (
    <div>
      <PageHero
        title="Explora Nuestros Tours"
        subtitle="Experiencias auténticas para conectar con la naturaleza"
        image="/carruselM1.png"   // Cambia esto según la página
        height="420px"
        align="center"
        overlay="rgba(0,0,0,0.45)"
      />

      <div style={{ padding: "3rem 2rem" }}>
        <h2 style={{ fontFamily: 'Times New Roman', fontSize: '32px' }}>
          Próximas aventuras
        </h2>

        {/* Aquí iría el listado de tours */}
      </div>
    </div>
  );
}
