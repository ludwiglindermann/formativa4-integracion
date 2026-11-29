import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmarDialogo } from '../componentes/confirmar-dialogo';
import { Libro } from '../modelos/libro';
import { LibrosFacade } from '../servicios/libros.facade';
import { NotificacionesService } from '../servicios/notificaciones.service';

@Component({
  selector: 'app-catalogo',
  imports: [FormsModule, RouterLink, ConfirmarDialogo],
  template: `
    <section class="portada">
      <div class="container py-4 py-md-5">
        <div class="row align-items-center g-4">
          <div class="col-12 col-lg-7">
            <h1 class="display-6 fw-bold">El catálogo de la biblioteca</h1>
            <p class="lead mb-0">Consulta, agrega, edita y elimina libros. Todo se guarda en Oracle Cloud a través del microservicio <code>biblioteca-ms</code>.</p>
          </div>
          <div class="col-6 col-lg-2 offset-lg-1">
            <div class="dato"><span>{{ facade.total() }}</span>libros</div>
          </div>
          <div class="col-6 col-lg-2">
            <div class="dato"><span>{{ facade.totalAutores() }}</span>autores</div>
          </div>
        </div>
      </div>
    </section>

    <div class="container mt-4">
      @if (facade.errorConexion(); as error) {
        <div class="alert alert-warning d-flex flex-column flex-sm-row align-items-sm-center gap-2" role="alert">
          <span class="flex-grow-1"><i class="bi bi-wifi-off me-2"></i>{{ error }} Revisa que biblioteca-ms esté encendido.</span>
          <button class="btn btn-sm btn-outline-dark" type="button" (click)="facade.cargar()">
            <i class="bi bi-arrow-clockwise me-1"></i>Reintentar
          </button>
        </div>
      }

      <div class="row g-2 align-items-end mb-3">
        <div class="col-12 col-md-6 col-lg-5">
          <label class="form-label" for="busqueda">Buscar por título o autor</label>
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-search"></i></span>
            <input id="busqueda" class="form-control" placeholder="Ej: Borges, Ficciones..."
                   [ngModel]="facade.busqueda()" (ngModelChange)="facade.busqueda.set($event)" />
          </div>
        </div>
        <div class="col-8 col-md-4 col-lg-3">
          <label class="form-label" for="genero">Género</label>
          <select id="genero" class="form-select" [ngModel]="facade.generoSeleccionado()"
                  (ngModelChange)="facade.generoSeleccionado.set($event)">
            <option value="">Todos</option>
            @for (g of facade.generos(); track g) { <option [value]="g">{{ g }}</option> }
          </select>
        </div>
        <div class="col-4 col-md-2 col-lg-2">
          <button class="btn btn-outline-secondary w-100" type="button" (click)="facade.limpiarFiltros()">Limpiar</button>
        </div>
      </div>

      @if (facade.cargando() && facade.total() === 0) {
        <div class="text-center py-5"><div class="spinner-border text-acento" role="status"></div><p class="mt-2">Cargando libros...</p></div>
      } @else if (facade.filtrados().length === 0) {
        <div class="vacio text-center py-5">
          <i class="bi bi-journal-x display-5"></i>
          <p class="mt-2 mb-0">{{ facade.total() === 0 ? 'Todavía no hay libros en el catálogo.' : 'Ningún libro coincide con la búsqueda.' }}</p>
        </div>
      } @else {
        <p class="text-secondary small">{{ facade.filtrados().length }} de {{ facade.total() }} libros</p>
        <div class="row g-3">
          @for (libro of facade.filtrados(); track libro.id) {
            <div class="col-12 col-sm-6 col-lg-4 col-xxl-3">
              <article class="tarjeta h-100 d-flex flex-column">
                <div class="lomo"></div>
                <div class="p-3 d-flex flex-column flex-grow-1">
                  <span class="badge genero align-self-start mb-2">{{ libro.genero }}</span>
                  <h2 class="h5 titulo mb-1"><a [routerLink]="['/libros', libro.id]">{{ libro.titulo }}</a></h2>
                  <p class="mb-3 text-secondary">{{ libro.autor }} · {{ libro.anioPublicacion }}</p>
                  <div class="mt-auto d-flex gap-2">
                    <a class="btn btn-sm btn-outline-secondary" [routerLink]="['/libros', libro.id]" [attr.aria-label]="'Ver ' + libro.titulo"><i class="bi bi-eye"></i> Ver</a>
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="['/libros', libro.id, 'editar']" [attr.aria-label]="'Editar ' + libro.titulo"><i class="bi bi-pencil"></i> Editar</a>
                    <button class="btn btn-sm btn-outline-danger ms-auto" type="button" (click)="aEliminar.set(libro)" [attr.aria-label]="'Eliminar ' + libro.titulo"><i class="bi bi-trash"></i></button>
                  </div>
                </div>
              </article>
            </div>
          }
        </div>
      }
    </div>

    <app-confirmar-dialogo [visible]="!!aEliminar()" titulo="Eliminar libro" [ocupado]="eliminando()"
      [mensaje]="'¿Seguro que quieres eliminar &quot;' + (aEliminar()?.titulo ?? '') + '&quot;? Esta acción no se puede deshacer.'"
      (confirmar)="eliminar()" (cancelar)="aEliminar.set(null)" />
  `,
})
export class Catalogo implements OnInit {
  readonly facade = inject(LibrosFacade);
  private readonly avisos = inject(NotificacionesService);
  readonly aEliminar = signal<Libro | null>(null);
  readonly eliminando = signal(false);

  ngOnInit(): void {
    void this.facade.cargar();
  }

  async eliminar(): Promise<void> {
    const libro = this.aEliminar();
    if (!libro) return;
    this.eliminando.set(true);
    const r = await this.facade.eliminar(libro);
    this.eliminando.set(false);
    this.aEliminar.set(null);
    this.avisos.mostrar(r.mensaje, r.ok ? 'success' : 'danger');
  }
}
