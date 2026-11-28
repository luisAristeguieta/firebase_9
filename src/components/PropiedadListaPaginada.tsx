import { useCallback, useEffect, useState } from "react";
import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import {
  CONSULTAS_PROPIEDADES,
  consultarPaginaPropiedades,
} from "../services/propiedadService.ts";
import type {
  ConsultaPropiedadId,
  PropiedadDoc,
  TipoPropiedad,
} from "../types/propiedad.ts";

interface PropiedadListaPaginadaProps {
  consultaActiva: ConsultaPropiedadId;
}

const CLASE_TIPO: Record<TipoPropiedad, string> = {
  Departamento: "type-badge--suv",
  Casa: "type-badge--sedan",
  Terreno: "type-badge--pickup",
  Local: "type-badge--hatchback",
};

const formatoPrecio = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function PropiedadListaPaginada({
  consultaActiva,
}: PropiedadListaPaginadaProps) {
  const [propiedades, setPropiedades] = useState<PropiedadDoc[]>([]);
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const [cursores, setCursores] = useState<
    Array<QueryDocumentSnapshot<DocumentData> | null>
  >([null]);
  const [ultimoDocumento, setUltimoDocumento] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hayMas, setHayMas] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarPagina = useCallback(
    async (
      numeroPagina: number,
      cursor: QueryDocumentSnapshot<DocumentData> | null
    ) => {
      setCargando(true);
      setError(null);
      try {
        const resultado = await consultarPaginaPropiedades(
          consultaActiva,
          cursor
        );
        setPropiedades(resultado.items);
        setUltimoDocumento(resultado.ultimoDocumento);
        setHayMas(resultado.hayMas);
        setPaginaActual(numeroPagina);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron consultar las propiedades."
        );
      } finally {
        setCargando(false);
      }
    },
    [consultaActiva]
  );

  useEffect(() => {
    setCursores([null]);
    void cargarPagina(1, null);
  }, [cargarPagina]);

  const irSiguiente = () => {
    if (!hayMas || !ultimoDocumento || cargando) return;
    const siguientePagina = paginaActual + 1;
    setCursores((prev) => {
      const copia = prev.slice(0, siguientePagina - 1);
      copia.push(ultimoDocumento);
      return copia;
    });
    void cargarPagina(siguientePagina, ultimoDocumento);
  };

  const irAnterior = () => {
    if (paginaActual <= 1 || cargando) return;
    const paginaAnterior = paginaActual - 1;
    const cursorAnterior = cursores[paginaAnterior - 1] ?? null;
    void cargarPagina(paginaAnterior, cursorAnterior);
  };

  const definicion =
    CONSULTAS_PROPIEDADES.find((c) => c.id === consultaActiva) ??
    CONSULTAS_PROPIEDADES[0];

  if (cargando) {
    return (
      <div className="state-box" role="status">
        Consultando propiedades en Cloud Firestore (página {paginaActual})...
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-box--error" role="alert">
        <strong>Error de consulta Firestore:</strong> {error}
      </div>
    );
  }

  if (propiedades.length === 0) {
    return (
      <div className="state-box">
        No se encontraron propiedades para el patrón{" "}
        <strong>{definicion.etiqueta}</strong>.
      </div>
    );
  }

  return (
    <section aria-label="Listado paginado de propiedades">
      <div className="results-meta">
        <span>
          Página <strong>{paginaActual}</strong> ·{" "}
          <strong>{propiedades.length}</strong> propiedades mostradas (máx. 10)
        </span>
        <span>{definicion.descripcion}</span>
      </div>

      <div className="vehicle-grid">
        {propiedades.map((prop) => (
          <article key={prop.id} className="vehicle-card">
            <div className="vehicle-card__top">
              <span className={`type-badge ${CLASE_TIPO[prop.tipo]}`}>
                {prop.tipo}
              </span>
              <span
                className={`status-pill ${
                  prop.disponible
                    ? "status-pill--available"
                    : "status-pill--unavailable"
                }`}
              >
                {prop.disponible ? "Disponible" : "No disponible"}
              </span>
            </div>

            <h2 className="vehicle-card__title">{prop.titulo}</h2>
            <p className="vehicle-card__price">{formatoPrecio.format(prop.precio)}</p>

            <dl className="vehicle-card__details">
              <div>
                <dt>Operación</dt>
                <dd>{prop.operacion}</dd>
              </div>
              <div>
                <dt>Ciudad</dt>
                <dd>{prop.ciudad}</dd>
              </div>
              <div>
                <dt>Habitaciones</dt>
                <dd>{prop.habitaciones}</dd>
              </div>
              <div>
                <dt>Área</dt>
                <dd>{prop.caracteristicas.areaM2} m²</dd>
              </div>
              <div>
                <dt>Parqueaderos</dt>
                <dd>{prop.caracteristicas.parqueaderos}</dd>
              </div>
              <div>
                <dt>Amoblado</dt>
                <dd>{prop.caracteristicas.amoblado ? "Sí" : "No"}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      <nav className="pagination-bar" aria-label="Paginación de propiedades">
        <button
          type="button"
          className="pagination-btn"
          onClick={irAnterior}
          disabled={paginaActual <= 1 || cargando}
        >
          ← Anterior
        </button>
        <span className="pagination-info">Página {paginaActual}</span>
        <button
          type="button"
          className="pagination-btn"
          onClick={irSiguiente}
          disabled={!hayMas || cargando}
        >
          Siguiente →
        </button>
      </nav>
    </section>
  );
}
