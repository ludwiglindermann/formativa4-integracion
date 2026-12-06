import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConfirmarDialogo } from '../componentes/confirmar-dialogo';
import { Libro } from '../modelos/libro';
import { LibrosFacade } from '../servicios/libros.facade';
import { NotificacionesService } from '../servicios/notificaciones.service';

@Component({
  selector: 'app-libro-detalle',
  imports: [RouterLink, ConfirmarDialogo],
  template: `
    <div class="container mt-4">
      <a routerLink="/" class="btn btn-link px-0 mb-3"><i class="bi bi-arrow-left me-1"></i>Volver al catálogo</a>
      @if (cargando()) {
        <div class="text-center py-5"><div class="spinner-border text-acento" role="status"></div></div>
      } @else if (libro(); as l) {
        <div class="row g-4">
          <div class="col-12 col-md-4 col-lg-3">
            <div class="portada-libro"><i class="bi bi-book-half"></i><span>{{ l.titulo }}</span></div>
          </div>
          <div class="col-12 col-md-8 col-lg-9">
            <span class="badge genero mb-2">{{ l.genero }}</span>
            <h1 class="h2">{{ l.titulo }}</h1>
            <dl class="row mt-3">
              <dt class="col-5 col-sm-3">Autor</dt><dd class="col-7 col-sm-9">{{ l.autor }}</dd>
              <dt class="col-5 col-sm-3">Año</dt><dd class="col-7 col-sm-9">{{ l.anioPublicacion }}</dd>
              <dt class="col-5 col-sm-3">Género</dt><dd class="col-7 col-sm-9">{{ l.genero }}</dd>
              <dt class="col-5 col-sm-3">ID en Oracle</dt><dd class="col-7 col-sm-9">{{ l.id }}</dd>
            </dl>
            <div class="d-flex flex-wrap gap-2">
              <a class="btn btn-primary" [routerLink]="['/libros', l.id, 'editar']"><i class="bi bi-pencil me-1"></i>Editar</a>
              <button class="btn btn-outline-danger" type="button" (click)="confirmando.set(true)"><i class="bi bi-trash me-1"></i>Eliminar</button>
            </div>
          </div>
        </div>
        <app-confirmar-dialogo [visible]="confirmando()" titulo="Eliminar libro" [ocupado]="eliminando()"
          [mensaje]="'¿Seguro que quieres eliminar &quot;' + l.titulo + '&quot;? Esta acción no se puede deshacer.'"
          (confirmar)="eliminar(l)" (cancelar)="confirmando.set(false)" />
      } @else {
        <div class="alert alert-warning">{{ error() }}</div>
      }
    </div>
  `,
})
export class LibroDetalle implements OnInit {
  /** :id de la ruta (withComponentInputBinding) */
  readonly id = input.required<string>();
  private readonly facade = inject(LibrosFacade);
  private readonly avisos = inject(NotificacionesService);
  private readonly router = inject(Router);

  readonly libro = signal<Libro | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly confirmando = signal(false);
  readonly eliminando = signal(false);

  ngOnInit(): void {
    void this.cargar();
  }

  /** Trae el libro desde el microservicio (GET /api/libros/{id}). */
  private async cargar(): Promise<void> {
    const r = await this.facade.obtener(Number(this.id()));
    this.libro.set(r.dato ?? null);
    this.error.set(r.mensaje);
    this.cargando.set(false);
  }

  async eliminar(libro: Libro): Promise<void> {
    this.eliminando.set(true);
    const r = await this.facade.eliminar(libro);
    this.eliminando.set(false);
    this.confirmando.set(false);
    this.avisos.mostrar(r.mensaje, r.ok ? 'success' : 'danger');
    if (r.ok) {
      await this.router.navigate(['/']);
    }
  }
}
