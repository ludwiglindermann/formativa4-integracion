import { TestBed } from '@angular/core/testing';
import { Libro } from '../modelos/libro';
import { ErrorApi, LibroApiService } from './libro-api.service';
import { LibrosFacade } from './libros.facade';

describe('LibrosFacade (patrón Facade)', () => {
  let facade: LibrosFacade;
  let api: { [K in keyof LibroApiService]: ReturnType<typeof vi.fn> };
  const catalogo: Libro[] = [
    { id: 1, titulo: 'Ficciones', autor: 'Jorge Luis Borges', anioPublicacion: 1944, genero: 'Cuento' },
    { id: 2, titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', anioPublicacion: 1967, genero: 'Realismo mágico' },
    { id: 3, titulo: 'El Aleph', autor: 'Jorge Luis Borges', anioPublicacion: 1949, genero: 'Cuento' },
  ];

  beforeEach(async () => {
    api = { listar: vi.fn(), obtener: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), eliminar: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: LibroApiService, useValue: api }] });
    facade = TestBed.inject(LibrosFacade);
    api.listar.mockResolvedValue(catalogo);
    await facade.cargar();
  });

  it('carga el catálogo desde el microservicio en el arreglo de Angular', () => {
    expect(facade.total()).toBe(3);
    expect(facade.totalAutores()).toBe(2);
    expect(facade.errorConexion()).toBeNull();
  });

  it('filtra por texto sin importar tildes ni mayúsculas, y por género', () => {
    facade.busqueda.set('garcia');
    expect(facade.filtrados().map(l => l.id)).toEqual([2]);
    facade.busqueda.set('');
    facade.generoSeleccionado.set('Cuento');
    expect(facade.filtrados().map(l => l.titulo)).toEqual(['El Aleph', 'Ficciones']);
    facade.limpiarFiltros();
    expect(facade.filtrados().length).toBe(3);
  });

  it('lista los géneros sin repetir y ordenados', () => {
    expect(facade.generos()).toEqual(['Cuento', 'Realismo mágico']);
  });

  it('crear agrega el libro devuelto por el microservicio (limpiando espacios)', async () => {
    const nuevo = { id: 4, titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' };
    api.crear.mockResolvedValue(nuevo);
    const r = await facade.crear({ titulo: '  Rayuela ', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    expect(api.crear).toHaveBeenCalledWith({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    expect(r.ok).toBe(true);
    expect(facade.total()).toBe(4);
  });

  it('actualizar reemplaza el libro en el arreglo', async () => {
    api.actualizar.mockResolvedValue({ ...catalogo[0], titulo: 'Ficciones (edición 1956)' });
    const r = await facade.actualizar(1, { ...catalogo[0], titulo: 'Ficciones (edición 1956)' });
    expect(r.ok).toBe(true);
    expect(facade.libros().find(l => l.id === 1)?.titulo).toBe('Ficciones (edición 1956)');
    expect(facade.total()).toBe(3);
  });

  it('eliminar quita el libro del arreglo', async () => {
    api.eliminar.mockResolvedValue(undefined);
    const r = await facade.eliminar(catalogo[1]);
    expect(r.ok).toBe(true);
    expect(facade.libros().some(l => l.id === 2)).toBe(false);
  });

  it('devuelve los errores por campo del microservicio (400) sin cambiar el catálogo', async () => {
    api.crear.mockRejectedValue(new ErrorApi(400, 'Los datos enviados no son validos', { genero: 'El genero es obligatorio' }));
    const r = await facade.crear({ titulo: 'X', autor: 'Y', anioPublicacion: 2000, genero: '' });
    expect(r.ok).toBe(false);
    expect(r.campos).toEqual({ genero: 'El genero es obligatorio' });
    expect(facade.total()).toBe(3);
  });

  it('traduce un 404 en un mensaje entendible', async () => {
    api.obtener.mockRejectedValue(new ErrorApi(404, 'No se encontro el libro con ID 99'));
    const r = await facade.obtener(99);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toBe('El libro no existe o ya fue eliminado.');
  });

  it('avisa cuando el microservicio no responde, sin inventar datos', async () => {
    api.listar.mockRejectedValue(new ErrorApi(0, 'No se pudo conectar con el microservicio de libros.'));
    await facade.cargar();
    expect(facade.errorConexion()).toContain('No se pudo conectar');
    expect(facade.cargando()).toBe(false);
  });
});
