# 🏠 Taller Práctico N° 9 — Aplicación NoSQL de Consulta con Firestore e IA (Plataforma Inmobiliaria)

Aplicación web interactiva de **solo consulta** en el dominio de **Plataforma Inmobiliaria** (`propiedades`), desarrollada con React, TypeScript y Cloud Firestore (`vehiculos-b1b9d`). Todas las consultas se ejecutan del lado del servidor mediante `getDocs`, `query`, `where`, `orderBy`, `limit(10)` y cursores `startAfter()`.

---

## 🎯 Objetivo y Patrones de Acceso

Implementar una aplicación cliente estrictamente de **solo lectura** (sin `addDoc`, `setDoc`, `updateDoc`, `deleteDoc`, `onSnapshot()`, `Array.prototype.filter()` ni `slice()` para paginar) que resuelve 4 patrones de acceso inmobiliarios con índices compuestos y paginación real de **10 propiedades por página**:

1. **Disponibles:** `where("disponible", "==", true)` + `orderBy("precio", "asc")`
2. **Departamentos disponibles:** `where("tipo", "==", "Departamento")` + `where("disponible", "==", true)` + `orderBy("precio", "asc")`
3. **Rango de precios (\$80k – \$250k):** `where("disponible", "==", true)` + `where("precio", ">=", 80000)` + `where("precio", "<=", 250000)` + `orderBy("precio", "asc")`
4. **Venta · 3+ habitaciones:** `where("operacion", "==", "Venta")` + `where("habitaciones", ">=", 3)` + `orderBy("habitaciones", "asc")` + `orderBy("precio", "asc")`

---

## 🧱 Modelo de Datos NoSQL (`propiedades`)

Colección principal `propiedades` con 44 documentos (`PROP001`–`PROP044`), campos escalares y objeto anidado tipo `Map` (`caracteristicas`):

```json
{
  "titulo": "Casa Adosada Valle de los Chillos",
  "tipo": "Casa",
  "operacion": "Venta",
  "ciudad": "Quito",
  "precio": 145000,
  "habitaciones": 3,
  "disponible": true,
  "caracteristicas": {
    "areaM2": 155,
    "parqueaderos": 2,
    "amoblado": false
  }
}
```

---

## 📐 Diagrama de Flujo

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         FLUJO SEED (ÚNICA VEZ)                          │
│                                                                         │
│  scripts/seed.ts ──► setDoc() ──► Cloud Firestore 🔥                    │
│  (script CLI)        (SDK)        (colección: "propiedades", ≥40 docs)  │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                   FLUJO READ / CONSULTA (SOLO LECTURA)                  │
│                                                                         │
│  Firestore 🔥 ──► query / where / orderBy ──► consultarPaginaPropiedades│
│  ("propiedades")  limit(10) / startAfter()    (propiedadService.ts)     │
│                                                       │                 │
│                                                       ▼                 │
│                                          PropiedadListaPaginada.tsx     │
│                                            (tarjetas Bento + cursor)    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Estructura del Proyecto

```text
├── Entregable/
│   ├── Disponibles.PNG               # Captura consulta propiedades disponibles
│   ├── Precios.PNG                   # Captura consulta rango de precios ($80k–$250k)
│   └── Propiedades.PNG               # Captura consola Firestore y Map caracteristicas
├── scripts/
│   └── seed.ts                       # Script independiente de siembra (≥ 40 propiedades)
├── src/
│   ├── components/
│   │   └── PropiedadListaPaginada.tsx # Catálogo Bento con filtros y paginación por cursor
│   ├── services/
│   │   └── propiedadService.ts       # Consultas de solo lectura en Firestore (query / startAfter)
│   ├── types/
│   │   └── propiedad.ts              # Interfaces TypeScript del modelo NoSQL y filtros
│   ├── App.css                       # Estilos de contenedores, filtros y paginación
│   ├── App.tsx                       # Componente raíz de la aplicación
│   ├── firebase.ts                   # Inicialización de Firebase y Cloud Firestore
│   ├── index.css                     # Tokens de diseño (DESIGN.md) y estilos globales
│   └── main.tsx                      # Entry point React
├── DESIGN.md                         # Sistema de diseño visual (Scrapbook)
├── package.json                      # Dependencias y scripts del proyecto
├── README.md                         # Documentación del taller y evidencias
└── roadmap.md                        # Plan de trabajo por fases con progreso
```

---

## 🛠️ Tecnologías

| Tecnología | Uso |
|---|---|
| **React 19** | Interfaz de usuario y gestión de estado de paginación |
| **TypeScript** | Tipado estricto del modelo NoSQL y consultas |
| **Vite** | Entorno de desarrollo y empaquetado |
| **Firebase SDK** | Conexión y consultas de solo lectura a Cloud Firestore |
| **Lucide React (`lucide-react`)** | Iconografía vectorial en filtros, tarjetas Bento y paginación |

---

## 🚀 Instalación, Siembra y Ejecución

```bash
# 1. Clonar el repositorio e instalar dependencias
git clone <https://github.com/luisAristeguieta/firebase_9>
npm install

# 2. Configurar credenciales en src/firebase.ts (o variables de entorno)

# 3. Sembrar >= 40 propiedades en Firestore (ejecutar una sola vez)
npx tsx scripts/seed.ts

# 4. Ejecutar en desarrollo
npm run dev

# 5. Compilar para producción
npx tsc -b && npm run build
```

---

## 📸 Entregables

| Evidencia | Captura |
|---|---|
| Consulta de propiedades disponibles ordenadas por precio ascendente | ![Propiedades Disponibles](./Entregable/Disponibles.PNG) |
| Consulta compuesta por rango de precios \$80k–\$250k ordenada por precio | ![Consulta Rango de Precios](./Entregable/Precios.PNG) |
| Consola de Cloud Firestore mostrando la colección `propiedades` y el objeto anidado `caracteristicas` | ![Consola Cloud Firestore y Map caracteristicas](./Entregable/Propiedades.PNG) |

---

## 📋 Componentes Principales

- **`src/components/PropiedadListaPaginada.tsx`**: Renderiza la cuadrícula Bento responsiva (`1 / 2 / 3` columnas), muestra los campos escalares y el objeto anidado `caracteristicas`, y controla la paginación **Anterior** / **Siguiente** mediante cursores.
- **`src/services/propiedadService.ts`**: Capa de acceso de solo lectura (`getDoc`, `getDocs`, `query`, `where`, `orderBy`, `limit`, `startAfter`) para los 4 patrones de consulta.
- **`scripts/seed.ts`**: Script independiente del frontend para poblar 44 propiedades variadas en `propiedades`.
