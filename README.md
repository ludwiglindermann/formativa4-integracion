# Formativa 4 – Integrando el FrontEnd con el BackEnd (DSY2205, Semana 6)

**Biblioteca Lumen**: app web en **Angular 22** integrada con el microservicio **biblioteca-ms**
(Spring Boot, generado con el arquetipo de la Formativa 3), que guarda los libros en **Oracle Cloud**.
Todo se ejecuta en **Docker**.

```
formativa4-integracion/
├── biblioteca-archetype/   Arquetipo Maven 1.1.0 (ahora incluye Dockerfile)
├── biblioteca-ms/          Microservicio de libros (CRUD + Oracle) → puerto 8080
├── biblioteca-web/         App Angular (CRUD de libros desde la interfaz) → puerto 4300 en Docker
├── scripts/                Scripts SQL de Oracle (usuario BIBLIOTECA_MS y tabla LIBRO)
├── postman/                Colección de pruebas del CRUD
└── docker-compose.yml      Levanta la app y el microservicio
```

## Arquitectura

```
Navegador ──► biblioteca-web (Angular + nginx, 4300) ──/api/libros──► biblioteca-ms (8080) ──► Oracle Cloud (Wallet)
Postman  ───────────────────────────────────────────────────────────► biblioteca-ms (8080)
```

- La app Angular llama a la API con `HttpClient` usando la ruta relativa `/api/libros`.
- En Docker, **nginx** (contenedor `biblioteca-web`) reenvía `/api/` al contenedor `biblioteca-ms`
  por la red interna de Docker. Con `npm start`, lo hace `proxy.conf.json` hacia `localhost:8080`.
- Los datos siempre se leen y guardan en **Oracle** a través del microservicio. Si el microservicio
  no responde, la app lo avisa (no inventa datos ni guarda información sensible en el navegador).

## CRUD integrado (FrontEnd → BackEnd → Oracle)

| Acción en la app | Petición | Endpoint |
|---|---|---|
| Ver el catálogo | GET | `/api/libros` |
| Ver el detalle / abrir para editar | GET | `/api/libros/{id}` |
| Agregar libro | POST | `/api/libros` |
| Guardar cambios | PUT | `/api/libros/{id}` |
| Eliminar libro | DELETE | `/api/libros/{id}` |

## Patrones de diseño

| Componente | Patrón | Dónde |
|---|---|---|
| biblioteca-web | **Facade** | `servicios/libros.facade.ts`: única puerta de entrada de las páginas; oculta la comunicación HTTP y mantiene el catálogo en un arreglo de Angular |
| biblioteca-web | **Observer** | Signals (`libros`, `filtrados`, `cargando`...): las páginas se actualizan solas |
| biblioteca-web | **Singleton** | Servicios `providedIn: 'root'` |
| biblioteca-ms / arquetipo | **Template Method** | `comun/patron/CrudServiceBase` (flujo CRUD común) y `LibroService` (pasos propios) |
| biblioteca-ms | **Builder** | `Libro.builder()...build()` |
| biblioteca-ms | Repository + DTO | `LibroRepository`, `LibroRequest`, `LibroResponse` |

## 1. Base de datos (Oracle Cloud)

Si ya hiciste la Formativa 3, el usuario `BIBLIOTECA_MS` ya existe. Para dejar los datos de ejemplo:
ejecutar `scripts/01_biblioteca_ms.sql` con la conexión de **BIBLIOTECA_MS** (F5 en SQL Developer).
Si no existe: primero `scripts/00_crear_usuario_BIBLIOTECA_MS.sql` como ADMIN.

## 2. Ejecutar en local

```bash
# Microservicio (requiere db-local.properties, ver db-local.properties.example)
cd biblioteca-ms && mvn spring-boot:run        # http://localhost:8080/api/libros

# App web
cd biblioteca-web && npm install && npm start  # http://localhost:4200
```

## 3. Ejecutar en Docker

Requisitos en esta carpeta: el Wallet descomprimido en `wallet/` y un archivo `.env` (copiar `.env.example`).

```bash
docker compose up -d --build
docker compose ps
docker compose push        # opcional: publica las imágenes en Docker Hub
```

| Contenedor | URL |
|---|---|
| biblioteca-web | http://localhost:4300 |
| biblioteca-ms | http://localhost:8080/api/libros |

## 4. Pruebas

```bash
cd biblioteca-ms  && mvn test                                  # pruebas JUnit + Mockito del servicio y del controlador
cd biblioteca-web && npx ng test --watch=false --coverage      # 24 pruebas Vitest + reporte de cobertura
```

Postman: importar `postman/Biblioteca.postman_collection.json`.

## Usar el arquetipo (versión 1.1.0)

```bash
cd biblioteca-archetype && mvn clean install
mvn archetype:generate -DarchetypeGroupId=cl.duoc.arquetipos -DarchetypeArtifactId=microservicio-crud-archetype \
    -DarchetypeVersion=1.1.0 -DgroupId=cl.duoc -DartifactId=otro-ms -Dversion=1.0.0 \
    -Dpackage=cl.duoc.otro -DdbUser=OTRO_MS -DserverPort=8080 -DinteractiveMode=false
```

## Versionado (Git)

Ramas `main` y `develop`, y una rama `feature/*` por funcionalidad, unidas con `--no-ff`:
`feature/arquetipo-docker`, `feature/microservicio-docker-pruebas`, `feature/frontend-angular`, `feature/docker-compose`.
Tag de la entrega: `v1.0.0`.

> Seguridad: `wallet/`, `db-local.properties` y `.env` están en `.gitignore` y nunca se suben ni se muestran.
