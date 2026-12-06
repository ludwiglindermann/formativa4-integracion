import { TestBed } from '@angular/core/testing';
import { LibrosFacade } from '../servicios/libros.facade';
import { LibroApiService } from '../servicios/libro-api.service';
import { crearApiEspia, textoDe } from '../testing/datos-prueba';
import { PiePagina } from './pie-pagina';

describe('PiePagina', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [PiePagina],
    providers: [{ provide: LibroApiService, useValue: crearApiEspia() }],
  }));

  it('indica que los datos vienen de Oracle cuando hay conexión', () => {
    const fixture = TestBed.createComponent(PiePagina);
    fixture.detectChanges();
    expect(textoDe(fixture.nativeElement)).toContain('Datos desde Oracle Cloud');
  });

  it('avisa cuando no hay conexión con el microservicio', () => {
    TestBed.inject(LibrosFacade).errorConexion.set('No se pudo conectar');
    const fixture = TestBed.createComponent(PiePagina);
    fixture.detectChanges();
    expect(textoDe(fixture.nativeElement)).toContain('Sin conexión con biblioteca-ms');
  });
});
