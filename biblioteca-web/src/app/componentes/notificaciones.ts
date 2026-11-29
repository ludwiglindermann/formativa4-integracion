import { Component, inject } from '@angular/core';
import { NotificacionesService } from '../servicios/notificaciones.service';

@Component({
  selector: 'app-notificaciones',
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" aria-live="polite">
      @for (n of servicio.lista(); track n.id) {
        <div class="toast show align-items-center border-0" [class]="'text-bg-' + n.tipo" role="status">
          <div class="d-flex">
            <div class="toast-body">{{ n.texto }}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Cerrar"
                    (click)="servicio.cerrar(n.id)"></button>
          </div>
        </div>
      }
    </div>
  `,
})
export class Notificaciones {
  readonly servicio = inject(NotificacionesService);
}
