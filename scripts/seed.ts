import { initializeApp } from "firebase/app";
import { collection, doc, getFirestore, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBqNsg5CfvRDRfhkLoLvZa9eAq7D67NMf4",
  authDomain: "vehiculos-b1b9d.firebaseapp.com",
  projectId: "vehiculos-b1b9d",
  storageBucket: "vehiculos-b1b9d.firebasestorage.app",
  messagingSenderId: "905041304763",
  appId: "1:905041304763:web:b7c99050674ad428cd1d9e",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

interface PropiedadSeed {
  id: string;
  titulo: string;
  tipo: "Departamento" | "Casa" | "Terreno" | "Local";
  operacion: "Venta" | "Alquiler";
  ciudad: string;
  precio: number;
  habitaciones: number;
  disponible: boolean;
  caracteristicas: {
    areaM2: number;
    parqueaderos: number;
    amoblado: boolean;
  };
}

const PROPIEDADES: PropiedadSeed[] = [
  { id: "PROP001", titulo: "Departamento Vista al Parque", tipo: "Departamento", operacion: "Venta", ciudad: "Quito", precio: 115000, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 88, parqueaderos: 1, amoblado: false } },
  { id: "PROP002", titulo: "Suite Ejecutiva La Carolina", tipo: "Departamento", operacion: "Alquiler", ciudad: "Quito", precio: 650, habitaciones: 1, disponible: true, caracteristicas: { areaM2: 52, parqueaderos: 1, amoblado: true } },
  { id: "PROP003", titulo: "Casa Familiar Cumbayá", tipo: "Casa", operacion: "Venta", ciudad: "Quito", precio: 295000, habitaciones: 4, disponible: true, caracteristicas: { areaM2: 260, parqueaderos: 3, amoblado: false } },
  { id: "PROP004", titulo: "Local Comercial Av. Amazonas", tipo: "Local", operacion: "Alquiler", ciudad: "Quito", precio: 1400, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 110, parqueaderos: 2, amoblado: false } },
  { id: "PROP005", titulo: "Terreno Residencial Tumbaco", tipo: "Terreno", operacion: "Venta", ciudad: "Quito", precio: 135000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 650, parqueaderos: 0, amoblado: false } },
  { id: "PROP006", titulo: "Departamento Dúplex González Suárez", tipo: "Departamento", operacion: "Venta", ciudad: "Quito", precio: 220000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 145, parqueaderos: 2, amoblado: true } },
  { id: "PROP007", titulo: "Casa Minimalista Samborondón", tipo: "Casa", operacion: "Venta", ciudad: "Guayaquil", precio: 340000, habitaciones: 4, disponible: true, caracteristicas: { areaM2: 310, parqueaderos: 3, amoblado: false } },
  { id: "PROP008", titulo: "Departamento Puerto Santa Ana", tipo: "Departamento", operacion: "Alquiler", ciudad: "Guayaquil", precio: 1100, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 95, parqueaderos: 1, amoblado: true } },
  { id: "PROP009", titulo: "Local Esquinero Urdesa Central", tipo: "Local", operacion: "Venta", ciudad: "Guayaquil", precio: 185000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 130, parqueaderos: 2, amoblado: false } },
  { id: "PROP010", titulo: "Terreno Industrial Vía a Daule", tipo: "Terreno", operacion: "Venta", ciudad: "Guayaquil", precio: 245000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 1200, parqueaderos: 0, amoblado: false } },
  { id: "PROP011", titulo: "Departamento Centro Histórico", tipo: "Departamento", operacion: "Venta", ciudad: "Cuenca", precio: 98000, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 82, parqueaderos: 1, amoblado: false } },
  { id: "PROP012", titulo: "Casa Quinta Yanuncay", tipo: "Casa", operacion: "Venta", ciudad: "Cuenca", precio: 210000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 220, parqueaderos: 2, amoblado: false } },
  { id: "PROP013", titulo: "Loft Moderno El Vergel", tipo: "Departamento", operacion: "Alquiler", ciudad: "Cuenca", precio: 580, habitaciones: 1, disponible: true, caracteristicas: { areaM2: 60, parqueaderos: 1, amoblado: true } },
  { id: "PROP014", titulo: "Local Comercial Remigio Crespo", tipo: "Local", operacion: "Alquiler", ciudad: "Cuenca", precio: 950, habitaciones: 0, disponible: false, caracteristicas: { areaM2: 85, parqueaderos: 1, amoblado: false } },
  { id: "PROP015", titulo: "Terreno Panorámico Challuabamba", tipo: "Terreno", operacion: "Venta", ciudad: "Cuenca", precio: 89000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 540, parqueaderos: 0, amoblado: false } },
  { id: "PROP016", titulo: "Departamento Frente al Mar Murciélago", tipo: "Departamento", operacion: "Venta", ciudad: "Manta", precio: 175000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 128, parqueaderos: 2, amoblado: true } },
  { id: "PROP017", titulo: "Casa de Playa Barbasquillo", tipo: "Casa", operacion: "Alquiler", ciudad: "Manta", precio: 1600, habitaciones: 4, disponible: true, caracteristicas: { areaM2: 240, parqueaderos: 2, amoblado: true } },
  { id: "PROP018", titulo: "Local Turístico Malecón Escénico", tipo: "Local", operacion: "Venta", ciudad: "Manta", precio: 142000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 92, parqueaderos: 1, amoblado: false } },
  { id: "PROP019", titulo: "Terreno Costero San Mateo", tipo: "Terreno", operacion: "Venta", ciudad: "Manta", precio: 112000, habitaciones: 0, disponible: false, caracteristicas: { areaM2: 700, parqueaderos: 0, amoblado: false } },
  { id: "PROP020", titulo: "Departamento Jardines de Ambato", tipo: "Departamento", operacion: "Venta", ciudad: "Ambato", precio: 84000, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 78, parqueaderos: 1, amoblado: false } },
  { id: "PROP021", titulo: "Casa Amplia Ficoa", tipo: "Casa", operacion: "Venta", ciudad: "Ambato", precio: 195000, habitaciones: 4, disponible: true, caracteristicas: { areaM2: 215, parqueaderos: 2, amoblado: false } },
  { id: "PROP022", titulo: "Local Céntrico Calle Bolívar", tipo: "Local", operacion: "Alquiler", ciudad: "Ambato", precio: 720, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 68, parqueaderos: 0, amoblado: false } },
  { id: "PROP023", titulo: "Departamento Penthouse República del Salvador", tipo: "Departamento", operacion: "Venta", ciudad: "Quito", precio: 315000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 190, parqueaderos: 2, amoblado: true } },
  { id: "PROP024", titulo: "Casa Renta Los Chillos", tipo: "Casa", operacion: "Alquiler", ciudad: "Quito", precio: 850, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 180, parqueaderos: 2, amoblado: false } },
  { id: "PROP025", titulo: "Departamento Económico Carcelén", tipo: "Departamento", operacion: "Venta", ciudad: "Quito", precio: 68000, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 66, parqueaderos: 1, amoblado: false } },
  { id: "PROP026", titulo: "Casa Esquinera Ceibos Norte", tipo: "Casa", operacion: "Venta", ciudad: "Guayaquil", precio: 235000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 205, parqueaderos: 2, amoblado: false } },
  { id: "PROP027", titulo: "Departamento Kennedy Norte", tipo: "Departamento", operacion: "Venta", ciudad: "Guayaquil", precio: 129000, habitaciones: 3, disponible: false, caracteristicas: { areaM2: 108, parqueaderos: 1, amoblado: false } },
  { id: "PROP028", titulo: "Suite Amoblada Orellana", tipo: "Departamento", operacion: "Alquiler", ciudad: "Guayaquil", precio: 750, habitaciones: 1, disponible: true, caracteristicas: { areaM2: 55, parqueaderos: 1, amoblado: true } },
  { id: "PROP029", titulo: "Local Plaza Mayor", tipo: "Local", operacion: "Venta", ciudad: "Guayaquil", precio: 162000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 105, parqueaderos: 1, amoblado: false } },
  { id: "PROP030", titulo: "Casa Moderna Puertas del Sol", tipo: "Casa", operacion: "Venta", ciudad: "Cuenca", precio: 248000, habitaciones: 4, disponible: true, caracteristicas: { areaM2: 230, parqueaderos: 2, amoblado: false } },
  { id: "PROP031", titulo: "Departamento Familiar Ordóñez Lasso", tipo: "Departamento", operacion: "Venta", ciudad: "Cuenca", precio: 138000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 118, parqueaderos: 2, amoblado: false } },
  { id: "PROP032", titulo: "Terreno Agrícola Gualaceo", tipo: "Terreno", operacion: "Venta", ciudad: "Cuenca", precio: 62000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 1500, parqueaderos: 0, amoblado: false } },
  { id: "PROP033", titulo: "Departamento Estudio Ibarra", tipo: "Departamento", operacion: "Alquiler", ciudad: "Ibarra", precio: 420, habitaciones: 1, disponible: true, caracteristicas: { areaM2: 46, parqueaderos: 1, amoblado: true } },
  { id: "PROP034", titulo: "Casa Campestre Yahuarcocha", tipo: "Casa", operacion: "Venta", ciudad: "Ibarra", precio: 168000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 195, parqueaderos: 2, amoblado: false } },
  { id: "PROP035", titulo: "Local Comercial Av. Atahualpa", tipo: "Local", operacion: "Alquiler", ciudad: "Ibarra", precio: 680, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 75, parqueaderos: 1, amoblado: false } },
  { id: "PROP036", titulo: "Departamento Nuevo Loja Centro", tipo: "Departamento", operacion: "Venta", ciudad: "Loja", precio: 92000, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 84, parqueaderos: 1, amoblado: false } },
  { id: "PROP037", titulo: "Casa Residencial La Pradera", tipo: "Casa", operacion: "Venta", ciudad: "Loja", precio: 178000, habitaciones: 3, disponible: false, caracteristicas: { areaM2: 190, parqueaderos: 2, amoblado: false } },
  { id: "PROP038", titulo: "Terreno Urbano Zamora Huayco", tipo: "Terreno", operacion: "Venta", ciudad: "Loja", precio: 74000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 420, parqueaderos: 0, amoblado: false } },
  { id: "PROP039", titulo: "Departamento Salinas Chipipe", tipo: "Departamento", operacion: "Venta", ciudad: "Salinas", precio: 149000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 112, parqueaderos: 1, amoblado: true } },
  { id: "PROP040", titulo: "Casa Vacacional Punta Blanca", tipo: "Casa", operacion: "Alquiler", ciudad: "Salinas", precio: 1350, habitaciones: 4, disponible: true, caracteristicas: { areaM2: 225, parqueaderos: 3, amoblado: true } },
  { id: "PROP041", titulo: "Departamento Terraza González Suárez", tipo: "Departamento", operacion: "Alquiler", ciudad: "Quito", precio: 1250, habitaciones: 2, disponible: false, caracteristicas: { areaM2: 105, parqueaderos: 2, amoblado: true } },
  { id: "PROP042", titulo: "Local Industrial Parque California", tipo: "Local", operacion: "Venta", ciudad: "Guayaquil", precio: 240000, habitaciones: 0, disponible: true, caracteristicas: { areaM2: 280, parqueaderos: 4, amoblado: false } },
  { id: "PROP043", titulo: "Casa Adosada Valle de los Chillos", tipo: "Casa", operacion: "Venta", ciudad: "Quito", precio: 145000, habitaciones: 3, disponible: true, caracteristicas: { areaM2: 155, parqueaderos: 2, amoblado: false } },
  { id: "PROP044", titulo: "Departamento Ejecutivo El Batán", tipo: "Departamento", operacion: "Venta", ciudad: "Quito", precio: 158000, habitaciones: 2, disponible: true, caracteristicas: { areaM2: 96, parqueaderos: 1, amoblado: true } },
];

async function seed() {
  console.log(`Sembrando ${PROPIEDADES.length} propiedades en Firestore...`);
  const ref = collection(db, "propiedades");

  for (const prop of PROPIEDADES) {
    const { id, ...data } = prop;
    await setDoc(doc(ref, id), data);
  }

  console.log(`Siembra completada: ${PROPIEDADES.length} documentos en "propiedades".`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error al sembrar propiedades:", err);
  process.exit(1);
});
