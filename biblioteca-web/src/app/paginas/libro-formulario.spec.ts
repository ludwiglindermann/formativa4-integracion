import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LibrosFacade } from '../servicios/libros.facade';
import { LibroFormulario } from './libro-formulario';

describe('LibroFormulario', () => {
  let fixture: ComponentFixture<LibroFormulario>;
  let facade: { crear: ReturnType<typeof vi.fn>; actualizar: ReturnType<typeof vi.fn>; obtener: ReturnType<typeof vi.fn>; generos: () => string[] };

  beforeEach(async () => {
    facade = { crear: vi.fn(), actualizar: vi.fn(), obtener: vi.fn(), generos: () => ['Cuento'] };
    await TestBed.configureTestingModule({
      imports: [LibroFormulario],
      providers: [provideRouter([]), { provide: LibrosFacade, useValue: facade }],
    }).compileComponents();
    fixture = TestBed.createComponent(LibroFormulario);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  const texto = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('muestra "Agregar libro" cuando no hay id', () => {
    expect(texto()).toContain('Agregar libro');
  });

  it('no envía el formulario vacío y muestra los errores de cada campo', async () => {
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(facade.crear).not.toHaveBeenCalled();
    expect(texto()).toContain('El título es obligatorio.');
    expect(texto()).toContain('El año es obligatorio.');
  });

  it('envía los datos válidos a la fachada (POST)', async () => {
    facade.crear.mockResolvedValue({ ok: true, mensaje: 'ok', dato: { id: 9 } });
    fixture.componentInstance.form.setValue({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    await fixture.componentInstance.guardar();
    expect(facade.crear).toHaveBeenCalledWith({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
  });

  it('muestra los errores por campo que devuelve el microservicio', async () => {
    facade.crear.mockResolvedValue({ ok: false, mensaje: 'Los datos enviados no son validos', campos: { autor: 'El autor no puede superar los 150 caracteres' } });
    fixture.componentInstance.form.setValue({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    await fixture.componentInstance.guardar();
    fixture.detectChanges();
    expect(texto()).toContain('El autor no puede superar los 150 caracteres');
  });
});
