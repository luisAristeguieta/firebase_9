import { useState } from "react";
import "./App.css";
import { PropiedadListaPaginada } from "./components/PropiedadListaPaginada.tsx";
import { CONSULTAS_PROPIEDADES } from "./services/propiedadService.ts";
import type { ConsultaPropiedadId } from "./types/propiedad.ts";

function App() {
  const [consultaActiva, setConsultaActiva] =
    useState<ConsultaPropiedadId>("disponibles");

  const definicionActiva =
    CONSULTAS_PROPIEDADES.find((c) => c.id === consultaActiva) ??
    CONSULTAS_PROPIEDADES[0];

  return (
    <div className="app-wrapper">
      <div className="collage-blob collage-blob--mint" aria-hidden="true" />
      <div
        className="collage-blob collage-blob--periwinkle"
        aria-hidden="true"
      />

      <header className="app-header">
        <span className="app-header__tag">Taller 9 · Plataforma Inmobiliaria</span>
        <h1 className="app-header__title">Catálogo Inmobiliario NoSQL</h1>
        <p className="app-header__subtitle">
          Consultas compuestas de solo lectura y paginación real de 10 en 10
          registros en Cloud Firestore usando <code>where()</code>,{" "}
          <code>orderBy()</code>, <code>limit(10)</code> y{" "}
          <code>startAfter()</code>.
        </p>
      </header>

      <section className="query-panel" aria-label="Patrones de consulta inmobiliaria">
        <div className="query-pills" role="tablist">
          {CONSULTAS_PROPIEDADES.map((consulta) => {
            const esActiva = consulta.id === consultaActiva;
            return (
              <button
                key={consulta.id}
                type="button"
                role="tab"
                aria-selected={esActiva}
                className={`query-pill ${esActiva ? "query-pill--active" : ""}`}
                onClick={() => setConsultaActiva(consulta.id)}
              >
                {consulta.etiqueta}
              </button>
            );
          })}
        </div>
        <p className="query-description">{definicionActiva.descripcion}</p>
      </section>

      <main>
        <PropiedadListaPaginada consultaActiva={consultaActiva} />
      </main>
    </div>
  );
}

export default App;
