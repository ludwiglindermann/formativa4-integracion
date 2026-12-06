import { computed, inject, Injectable, signal } from '@angular/core';
import { DatosLibro, Libro, Resultado } from '../modelos/libro';
import { ErrorApi, ErrorApiDesde, LibroApiService } from './libro-api.service';

/**
 * PATRON DE DISENO: FACADE (estructural).
 *
 * Es la unica puerta de entrada que usan las paginas para trabajar con los libros.
 * Oculta los detalles de la comunicacion HTTP con biblioteca-ms (LibroApiService),
 * guarda el catalogo en un arreglo de Angular (signal) y entrega resultados simples
 * ({ ok, mensaje }) que las paginas solo tienen que mostrar.
 *
 * Tambien aplica OBSERVER: las paginas leen signals (libros, filtrados, cargando...)
 * y se actualizan solas cuando la fachada cambia los datos.
 *
 * Los datos siempre se leen y guardan en Oracle a traves del microservicio:
 * la lista local es solo una copia de lo que respondio el BackEnd.
 */
@Injectable({ providedIn: 'root' })
export class LibrosFacade {
  private readonly api = inject(LibroApiService);

  // ----- Estado (arreglo de Angular con los libros traidos de Oracle) -----
  private readonly _libros = signal<Libro[]>([]);
  readonly libros = this._libros.asReadonly();
  readonly cargando = signal(false);
  /** Mensaje cuando no se pudo cargar el catalogo (sin conexion o error del servidor); null si todo esta bien */
  readonly errorConexion = signal<string | null>(null);

  // ----- Filtros del catalogo -----
  readonly busqueda = signal('');
  readonly generoSeleccionado = signal('');

  readonly generos = computed(() =>
    [...new Set(this._libros().map(l => l.genero))].sort((a, b) => a.localeCompare(b)));

  readonly filtrados = computed(() => {
    const texto = normalizar(this.busqueda());
    const genero = this.generoSeleccionado();
    return this._libros()
      .filter(l => !genero || l.genero === genero)
      .filter(l => !texto || normalizar(`${l.titulo} ${l.autor}`).includes(texto))
      .sort((a, b) => a.titulo.localeCompare(b.titulo));
  });

  readonly total = computed(() => this._libros().length);
  readonly totalAutores = computed(() => new Set(this._libros().map(l => l.autor)).size);

  /** GET /api/libros: carga todo el catalogo desde Oracle */
  async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this._libros.set(await this.api.listar());
      this.errorConexion.set(null);
    } catch (e) {
      this.errorConexion.set(ErrorApiDesde(e).message);
    } finally {
      this.cargando.set(false);
    }
  }

  /** GET /api/libros/{id}: trae un libro directamente del microservicio */
  async obtener(id: number): Promise<Resultado<Libro>> {
    try {
      const libro = await this.api.obtener(id);
      this.reemplazar(libro);
      return { ok: true, mensaje: '', dato: libro };
    } catch (e) {
      return this.fallo(e);
    }
  }

  /** POST /api/libros */
  async crear(datos: DatosLibro): Promise<Resultado<Libro>> {
    try {
      const creado = await this.api.crear(limpiar(datos));
      this._libros.update(l => [...l, creado]);
      return { ok: true, mensaje: `Se agregó "${creado.titulo}" al catálogo.`, dato: creado };
    } catch (e) {
      return this.fallo(e);
    }
  }

  /** PUT /api/libros/{id} */
  async actualizar(id: number, datos: DatosLibro): Promise<Resultado<Libro>> {
    try {
      const actualizado = await this.api.actualizar(id, limpiar(datos));
      this.reemplazar(actualizado);
      return { ok: true, mensaje: `Se actualizó "${actualizado.titulo}".`, dato: actualizado };
    } catch (e) {
      return this.fallo(e);
    }
  }

  /** DELETE /api/libros/{id} */
  async eliminar(libro: Libro): Promise<Resultado> {
    try {
      await this.api.eliminar(libro.id);
      this._libros.update(l => l.filter(x => x.id !== libro.id));
      return { ok: true, mensaje: `Se eliminó "${libro.titulo}" del catálogo.` };
    } catch (e) {
      return this.fallo(e);
    }
  }

  limpiarFiltros(): void {
    this.busqueda.set('');
    this.generoSeleccionado.set('');
  }

  // ----- Auxiliares -----
  private reemplazar(libro: Libro): void {
    this._libros.update(l => l.some(x => x.id === libro.id)
      ? l.map(x => (x.id === libro.id ? libro : x))
      : [...l, libro]);
  }

  private fallo<T>(e: unknown): Resultado<T> {
    const error = e instanceof ErrorApi ? e : ErrorApiDesde(e);
    if (error.sinConexion) {
      this.errorConexion.set(error.message);
    }
    if (error.estado === 404) {
      return { ok: false, mensaje: 'El libro no existe o ya fue eliminado.' };
    }
    return { ok: false, mensaje: error.message, campos: error.campos };
  }
}

function limpiar(d: DatosLibro): DatosLibro {
  return { titulo: d.titulo.trim(), autor: d.autor.trim(), anioPublicacion: Number(d.anioPublicacion), genero: d.genero.trim() };
}

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
