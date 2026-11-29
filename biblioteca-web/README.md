# biblioteca-web (Angular 22)

App web de **Biblioteca Lumen**. Consume el microservicio `biblioteca-ms` con `HttpClient` y muestra
el CRUD completo de libros: catálogo con búsqueda y filtro por género, detalle, agregar, editar y eliminar.

```bash
npm install
npm start                           # http://localhost:4200 (proxy.conf.json → localhost:8080)
npx ng test --watch=false --coverage
```

| Ruta | Página |
|---|---|
| `/` | Catálogo (GET /api/libros), con búsqueda, filtro y eliminación |
| `/libros/nuevo` | Agregar libro (POST) |
| `/libros/:id` | Detalle (GET /api/libros/{id}) y eliminación (DELETE) |
| `/libros/:id/editar` | Editar libro (PUT) |

- **Patrón Facade**: `src/app/servicios/libros.facade.ts`.
- Validaciones del formulario: obligatorios, largos mínimos y máximos, sin solo espacios, año entre 1000
  y el año actual; además se muestran los errores por campo que devuelve el microservicio (400).
- Diseño responsivo con la grilla de Bootstrap: 1 columna en móvil, 2 en tablet y 3-4 en escritorio.
