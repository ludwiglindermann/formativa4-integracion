import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BarraNavegacion } from './componentes/barra-navegacion';
import { Notificaciones } from './componentes/notificaciones';
import { PiePagina } from './componentes/pie-pagina';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BarraNavegacion, PiePagina, Notificaciones],
  template: `
    <app-barra-navegacion />
    <main class="flex-grow-1"><router-outlet /></main>
    <app-pie-pagina />
    <app-notificaciones />
  `,
  host: { class: 'd-flex flex-column min-vh-100' },
})
export class App {}
