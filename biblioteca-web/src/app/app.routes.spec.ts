import { routes } from './app.routes';
import { Catalogo } from './paginas/catalogo';
import { LibroDetalle } from './paginas/libro-detalle';
import { LibroFormulario } from './paginas/libro-formulario';
import { NoEncontrada } from './paginas/no-encontrada';

describe('Rutas de la aplicación', () => {
  it('cada ruta carga la página que corresponde', async () => {
    const esperadas: Record<string, unknown> = {
      '': Catalogo, 'libros/nuevo': LibroFormulario, 'libros/:id': LibroDetalle,
      'libros/:id/editar': LibroFormulario, '**': NoEncontrada,
    };
    for (const ruta of routes) {
      const componente = await (ruta.loadComponent as () => Promise<unknown>)();
      expect(componente).withContext(ruta.path!).toBe(esperadas[ruta.path!]);
      expect(ruta.title).toContain('Biblioteca Lumen');
    }
  });
});
