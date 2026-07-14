# Arquitectura del Proyecto: Mapa de Mitología Comparada

## 1. Visión general

Plataforma web que permite explorar eventos "mitológicos" descritos por distintas civilizaciones a lo largo de la historia, identificar puntos en común entre relatos de culturas sin contacto directo, y generar una conclusión sobre qué tan probable es que distintas civilizaciones estén describiendo el mismo hecho.

El sistema tiene tres puertas de entrada que comparten el mismo grafo de datos: un mapa-línea de tiempo (exploración geográfica/temporal), un buscador semántico (exploración por hecho concreto), y una vista de grafo bipartito (exploración por conexiones).

## 2. Modelo de datos

### 2.1 Entidades principales

**Culture** (civilización)
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | identificador |
| name | text | nombre de la civilización |
| region_geojson | geometry (PostGIS) | polígono de la zona histórica |
| period_start / period_end | int | rango de años (negativo = a.C.) |
| language_family | text | familia lingüística |

**Myth** (mito/evento arquetípico)
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | identificador |
| title | text | nombre del arquetipo ("Diluvio universal") |
| description | text | resumen del núcleo narrativo |
| embedding | vector | embedding semántico para búsqueda |

**Account** (relato — la versión concreta de una cultura sobre un mito)
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | identificador |
| culture_id | fk → Culture | |
| myth_id | fk → Myth | |
| summary | text | resumen del relato específico |
| year_min / year_max | int | rango estimado de registro |
| year_certainty | enum | alto / medio / bajo |
| interpretive_tradition | enum | académica / religiosa-tradicional / especulativa-paleocontacto |
| embedding | vector | embedding del texto del relato |

**Source** (fuente)
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | identificador |
| account_id | fk → Account | |
| citation | text | referencia bibliográfica |
| source_type | enum | primaria / académica / divulgativa / especulativa |
| url | text | opcional |

**Motif** (motivo narrativo granular)
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | identificador |
| name | text | ej. "arca/embarcación", "advertencia divina" |

**account_motifs** (tabla puente N:N entre Account y Motif)

**Hypothesis** (conclusión generada sobre un Mito)
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | identificador |
| myth_id | fk → Myth | |
| confidence_score | float (0–1) | calculado, ver sección 4 |
| summary | text | conclusión en lenguaje natural |
| generated_at | timestamp | se recalcula al agregar/editar Accounts |

### 2.2 Extensiones de Postgres (Supabase)

`pgvector` para los campos `embedding` (búsqueda semántica de Myth/Account).
`postgis` para `region_geojson` (zonas históricas en el mapa).

## 3. Pipeline de investigación asistida por IA

### 3.1 Disparadores

El pipeline se activa en dos casos: el usuario busca un hecho que no tiene match semántico suficiente en la base, o el usuario hace clic en "investigar más civilizaciones" sobre un Myth existente.

### 3.2 Flujo

1. Se crea una fila en una tabla `research_jobs` con estado `pending`.
2. Una función serverless en Python (Vercel) toma el job, llama a la API de Claude con la tool de `web_search` habilitada, y le pide investigar el hecho.
3. La respuesta del modelo se fuerza a un esquema JSON validado con Pydantic: lista de civilizaciones encontradas, resumen del relato, fuente citable, tipo de fuente, rango de años estimado, tradición interpretativa.
4. Si algún campo obligatorio falta o la fuente no es verificable, el job pasa a estado `needs_review` en vez de escribirse directo en la base — evita que alucinaciones del modelo se cuelen como "hechos".
5. Si la validación pasa, se generan los embeddings (Myth/Account) y se insertan las filas correspondientes en Supabase.
6. El job pasa a estado `completed`. Supabase Realtime notifica al frontend automáticamente (no hace falta polling).
7. Se dispara el recálculo de `Hypothesis` para ese Myth (sección 4).

### 3.3 Por qué Pydantic + Python

El riesgo principal de este dominio es que el modelo "redondee" certeza donde no la hay (mitología comparada seria vs. interpretaciones tipo paleocontacto). Forzar un esquema validado con tipos estrictos y campos obligatorios (fuente, tipo de fuente, tradición interpretativa) es la barrera técnica contra eso.

## 4. Metodología de scoring de la Hypothesis

El `confidence_score` se calcula como un promedio ponderado de cuatro factores, cada uno normalizado entre 0 y 1:

**Atestación independiente (peso alto):** número de civilizaciones con relato del mismo Myth que no tuvieron contacto cultural conocido entre sí. Civilizaciones vecinas o con rutas comerciales documentadas pesan menos que civilizaciones geográficamente aisladas entre sí.
**Solapamiento de motivos (peso alto):** cuántos Motifs concretos comparten los Accounts (no solo "hubo un diluvio", sino detalles específicos: número de supervivientes, tipo de aviso, objeto/vehículo).
**Proximidad temporal de registro (peso medio):** si los relatos fueron registrados en ventanas de tiempo muy distintas, aumenta la posibilidad de difusión cultural en vez de origen independiente, lo cual se nota en el resumen pero no necesariamente baja el score de "mismo evento".
**Calidad de fuente (peso medio):** promedio ponderado de `source_type` entre todos los Accounts del Myth — fuentes primarias/académicas pesan más que especulativas.

El `summary` de la Hypothesis se redacta explícitamente evitando afirmaciones de verdad histórica; el formato esperado es: *"Evento con atestación en N civilizaciones [lista], posible origen independiente / difusión cultural, interpretación dominante: X, interpretaciones alternativas: Y/Z, confianza: alta/media/baja."*

## 5. Búsqueda semántica

El input libre del usuario se convierte en embedding (mismo modelo usado para `Myth.embedding` y `Account.embedding`) y se compara por similitud de coseno usando el índice de `pgvector`. Si la similitud máxima supera un umbral, navega directo al Myth existente. Si no, dispara el pipeline de investigación (sección 3).

## 6. Frontend

### 6.1 Vista mapa-timeline

Mapa con capas GeoJSON de `Culture.region_geojson`, sincronizado a un slider de años que filtra qué culturas/Accounts están activos en el rango seleccionado. Clic en una zona despliega los Accounts de esa Culture en ese periodo, con salto directo al Myth relacionado.

### 6.2 Vista buscador

Input de texto libre → embedding → búsqueda en pgvector → resultado existente o disparo de investigación nueva con estado visible (pending/researching/completed) vía Supabase Realtime.

### 6.3 Vista grafo

Grafo bipartito: nodos Culture y Myth, con Account como arista enriquecida (al pasar el mouse sobre la arista se ve el resumen del relato). Filtros por periodo, región, y tradición interpretativa.

## 7. Stack técnico resumen

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite |
| Hosting frontend | Vercel |
| Backend / pipeline IA | Funciones serverless Python (@vercel/python) |
| Validación de esquemas IA | Pydantic |
| Base de datos | Supabase (PostgreSQL) |
| Extensiones DB | pgvector, PostGIS |
| Tiempo real | Supabase Realtime |
| Mapa | MapLibre / deck.gl |
| Grafo | react-force-graph o Sigma.js |
| IA de investigación | API de Claude con web_search |

## 8. Patrón asíncrono (resumen)

`research_jobs` (pending → researching → needs_review/completed) es la pieza central que conecta todo: el frontend solo escribe el job inicial y escucha cambios vía Supabase Realtime, sin necesidad de mantener conexión abierta ni hacer polling manual.

## 9. Roadmap sugerido

**Fase 1:** Esquema de base de datos en Supabase + función Python mínima que investigue un Myth y lo guarde (sin frontend).
**Fase 2:** Buscador semántico + vista de grafo básica.
**Fase 3:** Mapa-timeline con zonas históricas (la parte más costosa en datos geográficos).
**Fase 4:** Scoring de Hypothesis y refinamiento de la metodología de confianza.
