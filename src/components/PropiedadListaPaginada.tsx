import { useCallback, useEffect, useState } from "react";
import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import {
  Armchair,
  BedDouble,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  Home,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Store,
  type LucideIcon,
} from "lucide-react";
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

const ICONO_TIPO: Record<TipoPropiedad, LucideIcon> = {
  Departamento: Building2,
  Casa: Home,
  Terreno: MapIcon,
  Local: Store,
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
      <div className="context-bar">
        <p className="context-bar__desc">{definicion.descripcion}</p>
        <span className="context-bar__pill">
          Página {paginaActual} · Máx. 10 por página
        </span>
      </div>

      <div className="bento-grid">
        {propiedades.map((prop) => {
          const IconoTipo = ICONO_TIPO[prop.tipo];
          const esAlquiler = prop.operacion === "Alquiler";

          return (
            <article key={prop.id} className="bento-card">
              <header className="bento-card__header">
                <div className="bento-card__badges">
                  <span className="bento-pill bento-pill--tipo">
                    <IconoTipo size={15} strokeWidth={2} aria-hidden="true" />
                    <span>{prop.tipo}</span>
                  </span>
                  <span
                    className={`bento-pill ${
                      esAlquiler
                        ? "bento-pill--alquiler"
                        : "bento-pill--venta"
                    }`}
                  >
                    {prop.operacion}
                  </span>
                </div>

                <span className="bento-card__city">
                  <MapPin size={15} strokeWidth={2} aria-hidden="true" />
                  <span>{prop.ciudad}</span>
                </span>
              </header>

              <h2 className="bento-card__title">{prop.titulo}</h2>

              <div className="bento-features">
                <div className="bento-feature">
                  <BedDouble size={16} strokeWidth={2} aria-hidden="true" />
                  <span>{prop.habitaciones} hab.</span>
                </div>
                <div className="bento-feature">
                  <Maximize2 size={16} strokeWidth={2} aria-hidden="true" />
                  <span>{prop.caracteristicas.areaM2} m²</span>
                </div>
                <div className="bento-feature">
                  <Car size={16} strokeWidth={2} aria-hidden="true" />
                  <span>{prop.caracteristicas.parqueaderos} parq.</span>
                </div>
                <div className="bento-feature">
                  <Armchair size={16} strokeWidth={2} aria-hidden="true" />
                  <span>
                    {prop.caracteristicas.amoblado ? "Amoblado" : "Sin amoblar"}
                  </span>
                </div>
              </div>

              <footer className="bento-card__footer">
                <p className="bento-card__price">
                  {formatoPrecio.format(prop.precio)}
                  {esAlquiler && (
                    <span className="bento-card__price-unit"> / mes</span>
                  )}
                </p>

                <span
                  className={`bento-status ${
                    prop.disponible
                      ? "bento-status--available"
                      : "bento-status--unavailable"
                  }`}
                >
                  <span className="bento-status__dot" aria-hidden="true" />
                  <span>{prop.disponible ? "Disponible" : "No disponible"}</span>
                </span>
              </footer>
            </article>
          );
        })}
      </div>

      <nav className="pagination-bar" aria-label="Paginación de propiedades">
        <button
          type="button"
          className="pagination-btn"
          onClick={irAnterior}
          disabled={paginaActual <= 1 || cargando}
        >
          <ChevronLeft size={17} strokeWidth={2} aria-hidden="true" />
          <span>Anterior</span>
        </button>
        <span className="pagination-info">Página {paginaActual}</span>
        <button
          type="button"
          className="pagination-btn"
          onClick={irSiguiente}
          disabled={!hayMas || cargando}
        >
          <span>Siguiente</span>
          <ChevronRight size={17} strokeWidth={2} aria-hidden="true" />
        </button>
      </nav>
    </section>
  );
}
