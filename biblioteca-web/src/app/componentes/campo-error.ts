import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Muestra el mensaje de error de un campo cuando el usuario ya lo toco. */
@Component({
  selector: 'app-campo-error',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (mensaje(); as m) {
      <div class="invalid-feedback d-block">{{ m }}</div>
    }
  `,
})
export class CampoError {
  readonly control = input.required<AbstractControl>();
  readonly etiqueta = input('Este campo');
  /** Error enviado por el microservicio para este campo (400) */
  readonly errorServidor = input<string | undefined>();

  mensaje(): string | null {
    const c = this.control();
    if (this.errorServidor()) {
      return this.errorServidor()!;
    }
    if (!c.errors || !(c.touched || c.dirty)) {
      return null;
    }
    const e = c.errors;
    if (e['required']) return `${this.etiqueta()} es obligatorio.`;
    if (e['soloEspacios']) return `${this.etiqueta()} no puede contener solo espacios.`;
    if (e['minlength']) return `${this.etiqueta()} debe tener al menos ${e['minlength'].requiredLength} caracteres.`;
    if (e['maxlength']) return `${this.etiqueta()} no puede superar los ${e['maxlength'].requiredLength} caracteres.`;
    if (e['anioEntero']) return 'Ingresa un año sin decimales.';
    if (e['anioRango']) return `El año debe estar entre 1000 y ${e['anioRango'].max}.`;
    return `${this.etiqueta()} no es válido.`;
  }
}
