import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-barra-navegacion',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-md barra">
      <div class="container">
        <a class="navbar-brand d-flex align-items-center gap-2" routerLink="/">
          <img src="logo.svg" alt="" width="36" height="36" />
          <span class="marca">Biblioteca <strong>Lumen</strong></span>
        </a>
        <button class="navbar-toggler" type="button" (click)="abierto.set(!abierto())"
                [attr.aria-expanded]="abierto()" aria-label="Abrir menú">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" [class.show]="abierto()">
          <ul class="navbar-nav ms-auto gap-md-2">
            <li class="nav-item">
              <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"
                 (click)="abierto.set(false)"><i class="bi bi-book me-1"></i>Catálogo</a>
            </li>
            <li class="nav-item">
              <a class="btn btn-acento" routerLink="/libros/nuevo" (click)="abierto.set(false)">
                <i class="bi bi-plus-lg me-1"></i>Agregar libro</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `,
})
export class BarraNavegacion {
  readonly abierto = signal(false);
}
