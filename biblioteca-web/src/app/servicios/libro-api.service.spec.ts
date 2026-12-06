import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ErrorApi, ErrorApiDesde, LibroApiService } from './libro-api.service';

describe('LibroApiService', () => {
  let api: LibroApiService;
  let http: HttpTestingController;
  const libro = { id: 1, titulo: 'Ficciones', autor: 'Jorge Luis Borges', anioPublicacion: 1944, genero: 'Cuento' };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(LibroApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET /api/libros lista los libros', async () => {
    const promesa = api.listar();
    const req = http.expectOne('/api/libros');
    expect(req.request.method).toBe('GET');
    req.flush([libro]);
    expect(await promesa).toEqual([libro]);
  });

  it('GET /api/libros/{id} obtiene un libro', async () => {
    const promesa = api.obtener(1);
    http.expectOne({ method: 'GET', url: '/api/libros/1' }).flush(libro);
    expect(await promesa).toEqual(libro);
  });

  it('POST /api/libros envía los datos del libro nuevo', async () => {
    const { id, ...datos } = libro;
    const promesa = api.crear(datos);
    const req = http.expectOne({ method: 'POST', url: '/api/libros' });
    expect(req.request.body).toEqual(datos);
    req.flush({ ...datos, id: 6 }, { status: 201, statusText: 'Created' });
    expect((await promesa).id).toBe(6);
  });

  it('PUT /api/libros/{id} actualiza el libro', async () => {
    const promesa = api.actualizar(1, { ...libro, titulo: 'El Aleph' });
    const req = http.expectOne({ method: 'PUT', url: '/api/libros/1' });
    expect(req.request.body.titulo).toBe('El Aleph');
    req.flush({ ...libro, titulo: 'El Aleph' });
    expect((await promesa).titulo).toBe('El Aleph');
  });

  it('DELETE /api/libros/{id} elimina el libro', async () => {
    const promesa = api.eliminar(1);
    http.expectOne({ method: 'DELETE', url: '/api/libros/1' }).flush(null, { status: 204, statusText: 'No Content' });
    await expectAsync(promesa).toBeResolved();
  });

  it('convierte un 400 del microservicio en ErrorApi con los errores por campo', async () => {
    const promesa = api.crear({ titulo: '', autor: 'X', anioPublicacion: 1, genero: '' });
    http.expectOne('/api/libros').flush(
      { estado: 400, error: 'Los datos enviados no son validos', campos: { titulo: 'El titulo es obligatorio' } },
      { status: 400, statusText: 'Bad Request' });
    const error = await promesa.catch(e => e) as ErrorApi;
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error.estado).toBe(400);
    expect(error.campos).toEqual({ titulo: 'El titulo es obligatorio' });
    expect(error.sinConexion).toBe(false);
  });

  it('no confunde un 403 (CORS) con falta de conexión', async () => {
    const promesa = api.crear({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    http.expectOne('/api/libros').flush('Invalid CORS request', { status: 403, statusText: 'Forbidden' });
    const error = await promesa.catch(e => e) as ErrorApi;
    expect(error.estado).toBe(403);
    expect(error.sinConexion).toBe(false);
    expect(error.message).toContain('403');
  });

  it('detecta cuando el microservicio no responde (502 del proxy)', async () => {
    const promesa = api.listar();
    http.expectOne('/api/libros').flush('Bad Gateway', { status: 502, statusText: 'Bad Gateway' });
    const error = await promesa.catch(e => e) as ErrorApi;
    expect(error.sinConexion).toBe(true);
    expect(error.message).toContain('No se pudo conectar');
  });

  it('responde un error del servidor (500) con su mensaje', async () => {
    const promesa = api.obtener(1);
    http.expectOne('/api/libros/1').flush({ estado: 500, error: 'Ocurrio un error inesperado' }, { status: 500, statusText: 'Server Error' });
    const error = await promesa.catch(e => e) as ErrorApi;
    expect(error.estado).toBe(500);
    expect(error.message).toBe('Ocurrio un error inesperado');
  });

  it('usa un mensaje genérico si el error del servidor no trae cuerpo JSON', async () => {
    const promesa = api.obtener(1);
    http.expectOne('/api/libros/1').flush('texto', { status: 500, statusText: 'Server Error' });
    const error = await promesa.catch(e => e) as ErrorApi;
    expect(error.message).toBe('El microservicio respondió con un error (500).');
  });
});

describe('ErrorApiDesde', () => {
  it('reutiliza un ErrorApi ya procesado', () => {
    const original = new ErrorApi(404, 'No se encontro el libro con ID 9');
    expect(ErrorApiDesde(original)).toBe(original);
  });

  it('convierte cualquier otro error en un error de conexión', () => {
    const error = ErrorApiDesde(new Error('x'));
    expect(error.estado).toBe(0);
    expect(error.sinConexion).toBeTrue();
  });
});

