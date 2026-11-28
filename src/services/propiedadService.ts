import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "../firebase.ts";
import type {
  CaracteristicasPropiedad,
  ConsultaPropiedadId,
  DefinicionConsultaPropiedad,
  OperacionPropiedad,
  PaginaPropiedades,
  PropiedadDoc,
  TipoPropiedad,
} from "../types/propiedad.ts";

export const COLECCION_PROPIEDADES = "propiedades";
export const TAMANO_PAGINA = 10;

export const CONSULTAS_PROPIEDADES: DefinicionConsultaPropiedad[] = [
  {
    id: "disponibles",
    etiqueta: "Disponibles",
    descripcion: "Propiedades disponibles ordenadas por precio ascendente.",
  },
  {
    id: "departamentos-disponibles",
    etiqueta: "Departamentos disponibles",
    descripcion:
      'Departamentos con disponible == true ordenados por precio ascendente.',
  },
  {
    id: "rango-precio",
    etiqueta: "Rango \$80k – \$250k",
    descripcion:
      "Propiedades disponibles entre \$80,000 y \$250,000 ordenadas por precio.",
  },
  {
    id: "venta-tres-habitaciones",
    etiqueta: "Venta · 3+ hab.",
    descripcion:
      'Propiedades en "Venta" con 3 o más habitaciones ordenadas por precio.',
  },
];

function mapearPropiedad(
  snapshot: QueryDocumentSnapshot<DocumentData>
): PropiedadDoc {
  const data = snapshot.data();
  const rawCar = (data.caracteristicas ?? {}) as Partial<CaracteristicasPropiedad>;

  return {
    id: snapshot.id,
    titulo: String(data.titulo ?? ""),
    tipo: (data.tipo as TipoPropiedad) ?? "Departamento",
    operacion: (data.operacion as OperacionPropiedad) ?? "Venta",
    ciudad: String(data.ciudad ?? ""),
    precio: Number(data.precio ?? 0),
    habitaciones: Number(data.habitaciones ?? 0),
    disponible: Boolean(data.disponible),
    caracteristicas: {
      areaM2: Number(rawCar.areaM2 ?? 0),
      parqueaderos: Number(rawCar.parqueaderos ?? 0),
      amoblado: Boolean(rawCar.amoblado),
    },
  };
}

function construirRestricciones(
  consultaId: ConsultaPropiedadId
): QueryConstraint[] {
  switch (consultaId) {
    case "disponibles":
      return [where("disponible", "==", true), orderBy("precio", "asc")];
    case "departamentos-disponibles":
      return [
        where("tipo", "==", "Departamento"),
        where("disponible", "==", true),
        orderBy("precio", "asc"),
      ];
    case "rango-precio":
      return [
        where("disponible", "==", true),
        where("precio", ">=", 80000),
        where("precio", "<=", 250000),
        orderBy("precio", "asc"),
      ];
    case "venta-tres-habitaciones":
      return [
        where("operacion", "==", "Venta"),
        where("habitaciones", ">=", 3),
        orderBy("habitaciones", "asc"),
        orderBy("precio", "asc"),
      ];
  }
}

export async function obtenerPropiedadPorId(
  id: string
): Promise<PropiedadDoc | null> {
  const ref = doc(db, COLECCION_PROPIEDADES, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return null;
  }
  const data = snap.data();
  const rawCar = (data.caracteristicas ?? {}) as Partial<CaracteristicasPropiedad>;
  return {
    id: snap.id,
    titulo: String(data.titulo ?? ""),
    tipo: (data.tipo as TipoPropiedad) ?? "Departamento",
    operacion: (data.operacion as OperacionPropiedad) ?? "Venta",
    ciudad: String(data.ciudad ?? ""),
    precio: Number(data.precio ?? 0),
    habitaciones: Number(data.habitaciones ?? 0),
    disponible: Boolean(data.disponible),
    caracteristicas: {
      areaM2: Number(rawCar.areaM2 ?? 0),
      parqueaderos: Number(rawCar.parqueaderos ?? 0),
      amoblado: Boolean(rawCar.amoblado),
    },
  };
}

export async function consultarPaginaPropiedades(
  consultaId: ConsultaPropiedadId,
  cursor?: QueryDocumentSnapshot<DocumentData> | null
): Promise<PaginaPropiedades> {
  const ref = collection(db, COLECCION_PROPIEDADES);
  const restricciones = construirRestricciones(consultaId);
  const q = cursor
    ? query(ref, ...restricciones, startAfter(cursor), limit(TAMANO_PAGINA + 1))
    : query(ref, ...restricciones, limit(TAMANO_PAGINA + 1));

  const snapshot = await getDocs(q);
  const docs = snapshot.docs;
  const hayMas = docs.length > TAMANO_PAGINA;
  const paginaDocs = hayMas ? docs.slice(0, TAMANO_PAGINA) : docs;

  return {
    items: paginaDocs.map(mapearPropiedad),
    ultimoDocumento:
      paginaDocs.length > 0 ? paginaDocs[paginaDocs.length - 1] : null,
    hayMas,
  };
}
