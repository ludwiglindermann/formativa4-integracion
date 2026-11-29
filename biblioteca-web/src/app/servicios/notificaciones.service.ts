import { Injectable, signal } from '@angular/core';

export interface Notificacion {
  id: number;
  texto: string;
  tipo: 'success' | 'danger' | 'info';
}

/** Mensajes breves (toasts) que se muestran arriba a la derecha. */
@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  readonly lista = signal<Notificacion[]>([]);
  private siguiente = 1;

  mostrar(texto: string, tipo: Notificacion['tipo'] = 'success'): void {
    const id = this.siguiente++;
    this.lista.update(l => [...l, { id, texto, tipo }]);
    setTimeout(() => this.cerrar(id), 4000);
  }

  cerrar(id: number): void {
    this.lista.update(l => l.filter(n => n.id !== id));
  }
}
