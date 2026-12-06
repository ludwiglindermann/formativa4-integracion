import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { anioValido, sinSoloEspacios } from '../validadores/validadores';
import { CampoError } from './campo-error';

describe('CampoError', () => {
  function mensajePara(control: FormControl, etiqueta = 'El título', errorServidor?: string): string | null {
    const fixture = TestBed.createComponent(CampoError);
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('etiqueta', etiqueta);
    fixture.componentRef.setInput('errorServidor', errorServidor);
    fixture.detectChanges();
    return fixture.componentInstance.mensaje();
  }

  const tocado = (valor: unknown, validadores: Parameters<typeof Validators.compose>[0]) => {
    const c = new FormControl(valor, Validators.compose(validadores));
    c.markAsTouched();
    return c;
  };

  beforeEach(() => TestBed.configureTestingModule({ imports: [CampoError] }));

  it('no muestra nada si el campo no ha sido tocado', () => {
    expect(mensajePara(new FormControl('', Validators.required))).toBeNull();
  });

  it('no muestra nada si el campo es válido', () => {
    expect(mensajePara(tocado('Ficciones', [Validators.required]))).toBeNull();
  });

  it('muestra un mensaje para cada tipo de error', () => {
    expect(mensajePara(tocado('', [Validators.required]))).toBe('El título es obligatorio.');
    expect(mensajePara(tocado('   ', [sinSoloEspacios]))).toBe('El título no puede contener solo espacios.');
    expect(mensajePara(tocado('A', [Validators.minLength(2)]))).toBe('El título debe tener al menos 2 caracteres.');
    expect(mensajePara(tocado('ABCD', [Validators.maxLength(3)]))).toBe('El título no puede superar los 3 caracteres.');
    expect(mensajePara(tocado(1990.5, [anioValido(2026)]), 'El año')).toBe('Ingresa un año sin decimales.');
    expect(mensajePara(tocado(3000, [anioValido(2026)]), 'El año')).toBe('El año debe estar entre 1000 y 2026.');
    expect(mensajePara(tocado('x', [Validators.email]), 'El correo')).toBe('El correo no es válido.');
  });

  it('prioriza el error enviado por el microservicio', () => {
    expect(mensajePara(new FormControl('Rayuela'), 'El título', 'El titulo ya existe'))
      .toBe('El titulo ya existe');
  });

  it('muestra el error también cuando el campo fue modificado (dirty)', () => {
    const c = new FormControl('', Validators.required);
    c.markAsDirty();
    expect(mensajePara(c)).toBe('El título es obligatorio.');
  });
});
