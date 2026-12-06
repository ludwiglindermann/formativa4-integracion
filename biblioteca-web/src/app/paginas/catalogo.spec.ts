import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ErrorApi, LibroApiService } from '../servicios/libro-api.service';
import { NotificacionesService } from '../servicios/notificaciones.service';
import { crearApiEspia, LIBROS_PRUEBA, textoDe } from '../testing/datos-prueba';
import { Catalogo } from './catalogo';

describe('Catalogo', () => {
  let fixture: ComponentFixture<Catalogo>;
  let api: jasmine.SpyObj<LibroApiService>;
  let el: HTMLElement;

  async function crear(): Promise<void> {
    fixture = TestBed.createComponent(Catalogo);
    el = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function refrescar(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    api = crearApiEspia();
    TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [provideRouter([]), { provide: LibroApiService, useValue: api }],
    });
  });

  it('carga los libros desde el microservicio y muestra los totales', async () => {
    api.listar.and.resolveTo(LIBROS_PRUEBA);
    await crear();
    expect(api.listar).toHaveBeenCalled();
    expect(el.querySelectorAll('article.tarjeta').length).toBe(3);
    expect(textoDe(el)).toContain('3 de 3 libros');
  });

  it('filtra por texto y por género, y limpia los filtros', async () => {
    api.listar.and.resolveTo(LIBROS_PRUEBA);
    await crear();
    const busqueda = el.querySelector('#busqueda') as HTMLInputElement;
    busqueda.value = 'borges';
    busqueda.dispatchEvent(new Event('input'));
    await refrescar();
    expect(el.querySelectorAll('article.tarjeta').length).toBe(1);

    busqueda.value = '';
    busqueda.dispatchEvent(new Event('input'));
    const genero = el.querySelector('#genero') as HTMLSelectElement;
    genero.value = 'Novela';
    genero.dispatchEvent(new Event('change'));
    await refrescar();
    expect(textoDe(el)).toContain('La casa de los espíritus');
    expect(el.querySelectorAll('article.tarjeta').length).toBe(1);

    (Array.from(el.querySelectorAll('button')).find(b => b.textContent?.includes('Limpiar')) as HTMLButtonElement).click();
    await refrescar();
    expect(el.querySelectorAll('article.tarjeta').length).toBe(3);
  });

  it('muestra un aviso cuando ningún libro coincide con la búsqueda', async () => {
    api.listar.and.resolveTo(LIBROS_PRUEBA);
    await crear();
    fixture.componentInstance.facade.busqueda.set('xyz');
    await refrescar();
    expect(textoDe(el)).toContain('Ningún libro coincide con la búsqueda.');
  });

  it('muestra un aviso cuando el catálogo está vacío', async () => {
    api.listar.and.resolveTo([]);
    await crear();
    expect(textoDe(el)).toContain('Todavía no hay libros en el catálogo.');
  });

  it('elimina un libro después de confirmar', async () => {
    api.listar.and.resolveTo([...LIBROS_PRUEBA]);
    api.eliminar.and.resolveTo();
    const avisos = spyOn(TestBed.inject(NotificacionesService), 'mostrar');
    await crear();

    (el.querySelector('article.tarjeta button.btn-outline-danger') as HTMLButtonElement).click();
    await refrescar();
    expect(el.querySelector('.modal')).not.toBeNull();

    await fixture.componentInstance.eliminar();
    await refrescar();
    expect(api.eliminar).toHaveBeenCalled();
    expect(el.querySelectorAll('article.tarjeta').length).toBe(2);
    expect(el.querySelector('.modal')).toBeNull();
    expect(avisos).toHaveBeenCalledWith(jasmine.stringContaining('Se eliminó'), 'success');
  });

  it('informa el error si el microservicio no puede eliminar el libro', async () => {
    api.listar.and.resolveTo([...LIBROS_PRUEBA]);
    api.eliminar.and.rejectWith(new ErrorApi(500, 'Ocurrio un error inesperado'));
    const avisos = spyOn(TestBed.inject(NotificacionesService), 'mostrar');
    await crear();
    fixture.componentInstance.aEliminar.set(LIBROS_PRUEBA[0]);
    await fixture.componentInstance.eliminar();
    expect(avisos).toHaveBeenCalledWith('Ocurrio un error inesperado', 'danger');
    expect(fixture.componentInstance.facade.total()).toBe(3);
  });

  it('cancelar cierra la ventana sin eliminar', async () => {
    api.listar.and.resolveTo(LIBROS_PRUEBA);
    await crear();
    fixture.componentInstance.aEliminar.set(LIBROS_PRUEBA[0]);
    await refrescar();
    (el.querySelector('.modal .btn-outline-secondary') as HTMLButtonElement).click();
    await refrescar();
    expect(el.querySelector('.modal')).toBeNull();
    expect(api.eliminar).not.toHaveBeenCalled();
  });

  it('eliminar sin un libro seleccionado no hace nada', async () => {
    api.listar.and.resolveTo(LIBROS_PRUEBA);
    await crear();
    await fixture.componentInstance.eliminar();
    expect(api.eliminar).not.toHaveBeenCalled();
  });

  it('muestra el error de conexión y permite reintentar', async () => {
    api.listar.and.rejectWith(new ErrorApi(0, 'No se pudo conectar con el microservicio de libros.'));
    await crear();
    expect(textoDe(el)).toContain('No se pudo conectar con el microservicio de libros.');

    api.listar.and.resolveTo(LIBROS_PRUEBA);
    (el.querySelector('.alert-warning button') as HTMLButtonElement).click();
    await refrescar();
    expect(el.querySelector('.alert-warning')).toBeNull();
    expect(el.querySelectorAll('article.tarjeta').length).toBe(3);
  });

  it('muestra un indicador de carga mientras llegan los libros', async () => {
    let resolver!: (libros: typeof LIBROS_PRUEBA) => void;
    api.listar.and.returnValue(new Promise(r => (resolver = r)));
    fixture = TestBed.createComponent(Catalogo);
    el = fixture.nativeElement;
    fixture.detectChanges();
    expect(textoDe(el)).toContain('Cargando libros...');
    resolver(LIBROS_PRUEBA);
    await refrescar();
    expect(el.querySelectorAll('article.tarjeta').length).toBe(3);
  });
});
