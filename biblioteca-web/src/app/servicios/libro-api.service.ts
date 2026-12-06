import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { DatosLibro, Libro } from '../modelos/libro';

/** Error devuelto por biblioteca-ms o por la red. */
export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
    readonly campos?: Record<string, string>,
  ) {
    super(mensaje);
  }

  /** true cuando el microservicio no respondio (apagado o sin conexion). */
  get sinConexion(): boolean {
    return this.estado === 0 || this.estado === 502 || this.estado === 503 || this.estado === 504;
  }
}

/**
 * Cliente HTTP del microservicio biblioteca-ms.
 * La URL es relativa (/api/libros): con "npm start" la reenvia proxy.conf.json a
 * localhost:8080, y en Docker la reenvia nginx al contenedor biblioteca-ms.
 */
@Injectable({ providedIn: 'root' })
export class LibroApiService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/libros';

  /** GET /api/libros: obtiene todos los libros */
  listar(): Promise<Libro[]> {
    return this.llamar(this.http.get<Libro[]>(this.url));
  }

  /** GET /api/libros/{id}: obtiene un libro por su ID */
  obtener(id: number): Promise<Libro> {
    return this.llamar(this.http.get<Libro>(`${this.url}/${id}`));
  }

  /** POST /api/libros: agrega un libro */
  crear(datos: DatosLibro): Promise<Libro> {
    return this.llamar(this.http.post<Libro>(this.url, datos));
  }

  /** PUT /api/libros/{id}: actualiza un libro */
  actualizar(id: number, datos: DatosLibro): Promise<Libro> {
    return this.llamar(this.http.put<Libro>(`${this.url}/${id}`, datos));
  }

  /** DELETE /api/libros/{id}: elimina un libro */
  eliminar(id: number): Promise<void> {
    return this.llamar(this.http.delete<void>(`${this.url}/${id}`));
  }

  private async llamar<T>(peticion: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(peticion);
    } catch (e) {
      throw ErrorApiDesde(e);
    }
  }
}

/** Convierte un error de HttpClient en un ErrorApi con un mensaje entendible. */
export function ErrorApiDesde(e: unknown): ErrorApi {
  if (e instanceof ErrorApi) {
    return e; // ya fue procesado: se conserva el mensaje original del microservicio
  }
  if (!(e instanceof HttpErrorResponse)) {
    return new ErrorApi(0, 'No se pudo conectar con el microservicio de libros.');
  }
  // Sin respuesta del microservicio (apagado, o el proxy no lo alcanza)
  if (e.status === 0 || e.status === 502 || e.status === 503 || e.status === 504 || e.status === 200) {
    return new ErrorApi(e.status === 200 ? 0 : e.status, 'No se pudo conectar con el microservicio de libros.');
  }
  if (e.status === 403) {
    return new ErrorApi(403, 'El microservicio rechazó la petición (403). Revisa la configuración CORS de biblioteca-ms.');
  }
  const cuerpo = typeof e.error === 'object' ? (e.error as { error?: string; campos?: Record<string, string> } | null) : null;
  return new ErrorApi(e.status, cuerpo?.error ?? `El microservicio respondió con un error (${e.status}).`, cuerpo?.campos);
}
