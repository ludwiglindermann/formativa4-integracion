import { Libro } from '../modelos/libro';

/** Catalogo de ejemplo para las pruebas (mismos libros del script SQL). */
export const LIBROS_PRUEBA: Libro[] = [
  { id: 1, titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', anioPublicacion: 1967, genero: 'Realismo mágico' },
  { id: 2, titulo: 'La casa de los espíritus', autor: 'Isabel Allende', anioPublicacion: 1982, genero: 'Novela' },
  { id: 3, titulo: 'Ficciones', autor: 'Jorge Luis Borges', anioPublicacion: 1944, genero: 'Cuento' },
];

/** Crea un espia de LibroApiService (no hace peticiones HTTP reales). */
export function crearApiEspia() {
  return jasmine.createSpyObj('LibroApiService', ['listar', 'obtener', 'crear', 'actualizar', 'eliminar']);
}

/** Texto visible de un elemento, sin espacios repetidos. */
export function textoDe(el: HTMLElement): string {
  return (el.textContent ?? '').replace(/\s+/g, ' ').trim();
}
