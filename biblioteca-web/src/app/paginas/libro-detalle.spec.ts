import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ErrorApi, LibroApiService } from '../servicios/libro-api.service';
import { NotificacionesService } from '../servicios/notificaciones.service';
import { crearApiEspia, LIBROS_PRUEBA, textoDe } from '../testing/datos-prueba';
import { LibroDetalle } from './libro-detalle';

describe('LibroDetalle', () => {
  let fixture: ComponentFixture<LibroDetalle>;
  let api: jasmine.SpyObj<LibroApiService>;
  let navegar: jasmine.Spy;
  let avisos: jasmine.Spy;

  async function crear(id: string): Promise<HTMLElement> {
    fixture = TestBed.createComponent(LibroDetalle);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    await esperarCarga();
    return fixture.nativeElement;
  }

  /** Espera a que termine ngOnInit (que llama al microservicio) y actualiza la vista. */
  async function esperarCarga(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await new Promise(r => setTimeout(r));
      await fixture.whenStable();
      fixture.detectChanges();
    }
  }

  beforeEach(() => {
    api = crearApiEspia();
    TestBed.configureTestingModule({
      imports: [LibroDetalle],
      providers: [provideRouter([]), { provide: LibroApiService, useValue: api }],
    });
    navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    avisos = spyOn(TestBed.inject(NotificacionesService), 'mostrar');
  });

  it('muestra los datos del libro obtenidos por su ID', async () => {
    api.obtener.and.resolveTo(LIBROS_PRUEBA[2]);
    const el = await crear('3');
    expect(api.obtener).toHaveBeenCalledWith(3);
    expect(textoDe(el)).toContain('Ficciones');
    expect(textoDe(el)).toContain('Jorge Luis Borges');
    expect(textoDe(el)).toContain('1944');
  });

  it('muestra un aviso cuando el libro no existe', async () => {
    api.obtener.and.rejectWith(new ErrorApi(404, 'No se encontro el libro con ID 99'));
    const el = await crear('99');
    expect(textoDe(el.querySelector('.alert')!)).toBe('El libro no existe o ya fue eliminado.');
  });

  it('elimina el libro, avisa y vuelve al catálogo', async () => {
    api.obtener.and.resolveTo(LIBROS_PRUEBA[2]);
    api.eliminar.and.resolveTo();
    const el = await crear('3');
    (Array.from(el.querySelectorAll('button')).find(b => b.textContent?.includes('Eliminar')) as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.modal')).not.toBeNull();

    await fixture.componentInstance.eliminar(LIBROS_PRUEBA[2]);
    expect(api.eliminar).toHaveBeenCalledWith(3);
    expect(avisos).toHaveBeenCalledWith(jasmine.stringContaining('Se eliminó'), 'success');
    expect(navegar).toHaveBeenCalledWith(['/']);
  });

  it('si no se puede eliminar, avisa y se queda en la página', async () => {
    api.obtener.and.resolveTo(LIBROS_PRUEBA[2]);
    api.eliminar.and.rejectWith(new ErrorApi(0, 'No se pudo conectar con el microservicio de libros.'));
    await crear('3');
    await fixture.componentInstance.eliminar(LIBROS_PRUEBA[2]);
    expect(avisos).toHaveBeenCalledWith('No se pudo conectar con el microservicio de libros.', 'danger');
    expect(navegar).not.toHaveBeenCalled();
  });

  it('cancelar cierra la ventana de confirmación', async () => {
    api.obtener.and.resolveTo(LIBROS_PRUEBA[2]);
    const el = await crear('3');
    fixture.componentInstance.confirmando.set(true);
    fixture.detectChanges();
    (el.querySelector('.modal .btn-outline-secondary') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.modal')).toBeNull();
  });
});
