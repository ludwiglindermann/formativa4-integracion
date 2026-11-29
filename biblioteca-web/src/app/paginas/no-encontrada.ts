import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrada',
  imports: [RouterLink],
  template: `
    <div class="container text-center py-5">
      <i class="bi bi-signpost-split display-3 text-acento"></i>
      <h1 class="h3 mt-3">Página no encontrada</h1>
      <a routerLink="/" class="btn btn-acento mt-2">Ir al catálogo</a>
    </div>
  `,
})
export class NoEncontrada {}
