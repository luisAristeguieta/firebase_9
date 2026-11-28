import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";

export type TipoPropiedad = "Departamento" | "Casa" | "Terreno" | "Local";

export type OperacionPropiedad = "Venta" | "Alquiler";

export interface CaracteristicasPropiedad {
  areaM2: number;
  parqueaderos: number;
  amoblado: boolean;
}

export interface Propiedad {
  titulo: string;
  tipo: TipoPropiedad;
  operacion: OperacionPropiedad;
  ciudad: string;
  precio: number;
  habitaciones: number;
  disponible: boolean;
  caracteristicas: CaracteristicasPropiedad;
}

export interface PropiedadDoc extends Propiedad {
  id: string;
}

export type ConsultaPropiedadId =
  | "disponibles"
  | "departamentos-disponibles"
  | "rango-precio"
  | "venta-tres-habitaciones";

export interface DefinicionConsultaPropiedad {
  id: ConsultaPropiedadId;
  etiqueta: string;
  descripcion: string;
}

export interface PaginaPropiedades {
  items: PropiedadDoc[];
  ultimoDocumento: QueryDocumentSnapshot<DocumentData> | null;
  hayMas: boolean;
}
