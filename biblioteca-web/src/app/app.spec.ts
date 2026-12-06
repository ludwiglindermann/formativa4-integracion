import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { LibroApiService } from './servicios/libro-api.service';
import { crearApiEspia } from './testing/datos-prueba';

describe('App', () => {
  it('muestra la barra de navegación, el contenido y el pie de página', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: LibroApiService, useValue: crearApiEspia() }],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-barra-navegacion')).not.toBeNull();
    expect(el.querySelector('router-outlet')).not.toBeNull();
    expect(el.querySelector('app-pie-pagina')).not.toBeNull();
    expect(el.querySelector('app-notificaciones')).not.toBeNull();
  });
});
