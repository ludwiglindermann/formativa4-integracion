#set( $symbol_pound = '#' )
# ${artifactId}

Microservicio generado con el arquetipo **microservicio-crud-archetype**.

${symbol_pound}${symbol_pound} Lineamientos que trae el arquetipo

- Arquitectura en capas: `controller` -> `service` -> `repository` -> `model`, con `dto` para el JSON.
- Patron **Template Method**: `comun.patron.CrudServiceBase` define el flujo CRUD comun;
  cada servicio solo implementa los pasos propios de su entidad.
- Manejo global de errores con `@RestControllerAdvice` (`comun.excepcion`).
- Conexion a Oracle Cloud con Wallet; credenciales fuera del codigo (`db-local.properties`).
- CORS habilitado para el FrontEnd local.

${symbol_pound}${symbol_pound} Como agregar una entidad

1. Crear la entidad JPA en `model`.
2. Crear su repositorio en `repository` (extiende `JpaRepository`).
3. Crear los DTO de entrada y salida en `dto`.
4. Crear el servicio en `service` extendiendo `CrudServiceBase`.
5. Crear el controlador REST en `controller`.

## Docker (desde la version 1.1.0 del arquetipo)

El proyecto generado incluye un `Dockerfile` de dos etapas (Maven compila, Java 17 JRE ejecuta)
y un `.dockerignore`. El Wallet de Oracle se monta como volumen en `/app/wallet` y la clave
se entrega con la variable de entorno `DB_PASSWORD`.
