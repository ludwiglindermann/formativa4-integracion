import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CampoError } from '../componentes/campo-error';
import { DatosLibro } from '../modelos/libro';
import { LibrosFacade } from '../servicios/libros.facade';
import { NotificacionesService } from '../servicios/notificaciones.service';
import { anioValido, sinSoloEspacios } from '../validadores/validadores';

export const GENEROS_SUGERIDOS = ['Novela', 'Cuento', 'Poesía', 'Ensayo', 'Realismo mágico', 'Ciencia ficción',
  'Fantasía', 'Misterio', 'Biografía', 'Historia', 'Tecnología', 'Fábula', 'Infantil'];

/** Formulario para agregar (/libros/nuevo) y editar (/libros/:id/editar) un libro. */
@Component({
  selector: 'app-libro-formulario',
  imports: [ReactiveFormsModule, RouterLink, CampoError],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-12 col-md-10 col-lg-7">
          <a routerLink="/" class="btn btn-link px-0 mb-3"><i class="bi bi-arrow-left me-1"></i>Volver al catálogo</a>
          <div class="panel p-3 p-md-4">
            <h1 class="h3 mb-1">{{ esEdicion() ? 'Editar libro' : 'Agregar libro' }}</h1>
            <p class="text-secondary">{{ esEdicion() ? 'Modifica los datos y guarda los cambios (PUT).' : 'Completa los datos del nuevo libro (POST).' }}</p>

            @if (error()) { <div class="alert alert-danger py-2" role="alert">{{ error() }}</div> }

            @if (cargando()) {
              <div class="text-center py-4"><div class="spinner-border text-acento" role="status"></div></div>
            } @else {
              <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
                <div class="mb-3">
                  <label class="form-label" for="titulo">Título</label>
                  <input id="titulo" class="form-control" formControlName="titulo" maxlength="200"
                         [class.is-invalid]="invalido('titulo')" />
                  <app-campo-error [control]="c.titulo" etiqueta="El título" [errorServidor]="camposServidor()['titulo']" />
                </div>
                <div class="mb-3">
                  <label class="form-label" for="autor">Autor</label>
                  <input id="autor" class="form-control" formControlName="autor" maxlength="150"
                         [class.is-invalid]="invalido('autor')" />
                  <app-campo-error [control]="c.autor" etiqueta="El autor" [errorServidor]="camposServidor()['autor']" />
                </div>
                <div class="row g-3">
                  <div class="col-12 col-sm-5">
                    <label class="form-label" for="anio">Año de publicación</label>
                    <input id="anio" type="number" class="form-control" formControlName="anioPublicacion"
                           [class.is-invalid]="invalido('anioPublicacion')" />
                    <app-campo-error [control]="c.anioPublicacion" etiqueta="El año" [errorServidor]="camposServidor()['anioPublicacion']" />
                  </div>
                  <div class="col-12 col-sm-7">
                    <label class="form-label" for="genero">Género</label>
                    <input id="genero" class="form-control" formControlName="genero" list="generos" maxlength="80"
                           [class.is-invalid]="invalido('genero')" />
                    <datalist id="generos">
                      @for (g of generos(); track g) { <option [value]="g"></option> }
                    </datalist>
                    <app-campo-error [control]="c.genero" etiqueta="El género" [errorServidor]="camposServidor()['genero']" />
                  </div>
                </div>
                <div class="d-flex flex-column flex-sm-row gap-2 mt-4">
                  <button class="btn btn-acento" type="submit" [disabled]="guardando() || form.disabled">
                    @if (guardando()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                    <i class="bi bi-check-lg me-1"></i>{{ esEdicion() ? 'Guardar cambios' : 'Agregar libro' }}
                  </button>
                  <a class="btn btn-outline-secondary" routerLink="/">Cancelar</a>
                </div>
              </form>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LibroFormulario implements OnInit {
  /** :id de la ruta; no viene cuando se agrega un libro nuevo */
  readonly id = input<string>();
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly facade = inject(LibrosFacade);
  private readonly avisos = inject(NotificacionesService);
  private readonly router = inject(Router);

  readonly esEdicion = computed(() => !!this.id());
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly camposServidor = signal<Record<string, string>>({});
  readonly generos = computed(() =>
    [...new Set([...GENEROS_SUGERIDOS, ...this.facade.generos()])].sort((a, b) => a.localeCompare(b)));

  readonly form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200), sinSoloEspacios]],
    autor: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150), sinSoloEspacios]],
    anioPublicacion: [null as unknown as number, [Validators.required, anioValido()]],
    genero: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80), sinSoloEspacios]],
  });
  readonly c = this.form.controls;

  ngOnInit(): void {
    if (this.esEdicion()) {
      void this.cargarLibro();
    }
  }

  /** Modo edicion: trae el libro desde el microservicio y lo carga en el formulario. */
  private async cargarLibro(): Promise<void> {
    this.cargando.set(true);
    const r = await this.facade.obtener(Number(this.id()));
    this.cargando.set(false);
    if (r.ok && r.dato) {
      const { titulo, autor, anioPublicacion, genero } = r.dato;
      this.form.setValue({ titulo, autor, anioPublicacion, genero });
    } else {
      this.error.set(r.mensaje);
      this.form.disable();
    }
  }

  invalido(campo: keyof typeof this.c): boolean {
    const control = this.c[campo];
    return (control.invalid && (control.touched || control.dirty)) || !!this.camposServidor()[campo];
  }

  async guardar(): Promise<void> {
    this.camposServidor.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados en rojo.');
      return;
    }
    this.error.set('');
    this.guardando.set(true);
    const datos = this.form.getRawValue() as DatosLibro;
    const r = this.esEdicion()
      ? await this.facade.actualizar(Number(this.id()), datos)
      : await this.facade.crear(datos);
    this.guardando.set(false);
    if (r.ok && r.dato) {
      this.avisos.mostrar(r.mensaje);
      await this.router.navigate(['/libros', r.dato.id]);
    } else {
      this.error.set(r.mensaje);
      this.camposServidor.set(r.campos ?? {});
    }
  }
}
