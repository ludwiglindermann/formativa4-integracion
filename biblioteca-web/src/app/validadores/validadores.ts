import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** El campo no puede contener solo espacios. */
export const sinSoloEspacios: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  typeof c.value === 'string' && c.value.length > 0 && c.value.trim().length === 0 ? { soloEspacios: true } : null;

/** Año de publicación entre 1000 y el año actual (el microservicio acepta hasta 2100). */
export function anioValido(anioActual = new Date().getFullYear()): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    if (c.value === null || c.value === '') {
      return null;
    }
    const anio = Number(c.value);
    if (!Number.isInteger(anio)) {
      return { anioEntero: true };
    }
    return anio < 1000 || anio > anioActual ? { anioRango: { max: anioActual } } : null;
  };
}
