/** Libro tal como lo entrega biblioteca-ms (LibroResponse). */
export interface Libro {
  id: number;
  titulo: string;
  autor: string;
  anioPublicacion: number;
  genero: string;
}

/** Datos que se envian para crear o actualizar un libro (LibroRequest). */
export type DatosLibro = Omit<Libro, 'id'>;

/** Resultado de una operacion de la fachada, para mostrar mensajes en pantalla. */
export interface Resultado<T = void> {
  ok: boolean;
  mensaje: string;
  dato?: T;
  /** Errores por campo devueltos por el microservicio (400) */
  campos?: Record<string, string>;
}
