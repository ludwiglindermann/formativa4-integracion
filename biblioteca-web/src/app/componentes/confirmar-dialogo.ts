import { Component, input, output } from '@angular/core';

/** Ventana de confirmacion propia (no usa confirm() del navegador). */
@Component({
  selector: 'app-confirmar-dialogo',
  template: `
    @if (visible()) {
      <div class="modal d-block" tabindex="-1" role="dialog" aria-modal="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h2 class="modal-title fs-5"><i class="bi bi-exclamation-triangle text-danger me-2"></i>{{ titulo() }}</h2>
            </div>
            <div class="modal-body">{{ mensaje() }}</div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" (click)="cancelar.emit()" [disabled]="ocupado()">Cancelar</button>
              <button type="button" class="btn btn-danger" (click)="confirmar.emit()" [disabled]="ocupado()">
                @if (ocupado()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop show"></div>
    }
  `,
})
export class ConfirmarDialogo {
  readonly visible = input(false);
  readonly titulo = input('Confirmar');
  readonly mensaje = input('');
  readonly ocupado = input(false);
  readonly confirmar = output<void>();
  readonly cancelar = output<void>();
}
