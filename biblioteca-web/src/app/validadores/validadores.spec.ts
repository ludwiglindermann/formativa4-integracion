import { FormControl } from '@angular/forms';
import { anioValido, sinSoloEspacios } from './validadores';

describe('Validadores', () => {
  it('sinSoloEspacios rechaza un texto con solo espacios', () => {
    expect(sinSoloEspacios(new FormControl('   '))).toEqual({ soloEspacios: true });
  });

  it('sinSoloEspacios acepta texto normal y vacío (de eso se encarga required)', () => {
    expect(sinSoloEspacios(new FormControl('Ficciones'))).toBeNull();
    expect(sinSoloEspacios(new FormControl(''))).toBeNull();
  });

  it('anioValido acepta años entre 1000 y el año actual', () => {
    const v = anioValido(2026);
    expect(v(new FormControl(1967))).toBeNull();
    expect(v(new FormControl(2026))).toBeNull();
    expect(v(new FormControl(null))).toBeNull();
  });

  it('anioValido rechaza años fuera de rango o con decimales', () => {
    const v = anioValido(2026);
    expect(v(new FormControl(999))).toEqual({ anioRango: { max: 2026 } });
    expect(v(new FormControl(2030))).toEqual({ anioRango: { max: 2026 } });
    expect(v(new FormControl(1990.5))).toEqual({ anioEntero: true });
  });
});
