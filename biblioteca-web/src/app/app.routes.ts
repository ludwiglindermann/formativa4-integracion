import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Catálogo · Biblioteca Lumen', loadComponent: () => import('./paginas/catalogo').then(m => m.Catalogo) },
  { path: 'libros/nuevo', title: 'Agregar libro · Biblioteca Lumen', loadComponent: () => import('./paginas/libro-formulario').then(m => m.LibroFormulario) },
  { path: 'libros/:id', title: 'Libro · Biblioteca Lumen', loadComponent: () => import('./paginas/libro-detalle').then(m => m.LibroDetalle) },
  { path: 'libros/:id/editar', title: 'Editar libro · Biblioteca Lumen', loadComponent: () => import('./paginas/libro-formulario').then(m => m.LibroFormulario) },
  { path: '**', title: 'No encontrada · Biblioteca Lumen', loadComponent: () => import('./paginas/no-encontrada').then(m => m.NoEncontrada) },
];
