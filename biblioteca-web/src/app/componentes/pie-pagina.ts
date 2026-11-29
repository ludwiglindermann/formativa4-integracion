import { Component, inject } from '@angular/core';
import { LibrosFacade } from '../servicios/libros.facade';

@Component({
  selector: 'app-pie-pagina',
  template: `
    <footer class="pie mt-5">
      <div class="container py-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <span>Biblioteca Lumen · DSY2205 Formativa 4 · Duoc UC</span>
        @if (facade.errorConexion()) {
          <span class="badge rounded-pill text-bg-warning"><i class="bi bi-wifi-off me-1"></i>Sin conexión con biblioteca-ms</span>
        } @else {
          <span class="badge rounded-pill text-bg-success"><i class="bi bi-database-check me-1"></i>Datos desde Oracle Cloud (biblioteca-ms)</span>
        }
      </div>
    </footer>
  `,
})
export class PiePagina {
  readonly facade = inject(LibrosFacade);
}
