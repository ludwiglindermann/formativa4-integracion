import { TestBed } from '@angular/core/testing';
import { NotificacionesService } from '../servicios/notificaciones.service';
import { Notificaciones } from './notificaciones';

describe('Notificaciones (componente y servicio)', () => {
  let servicio: NotificacionesService;

  beforeEach(() => {
    jasmine.clock().install();
    TestBed.configureTestingModule({ imports: [Notificaciones] });
    servicio = TestBed.inject(NotificacionesService);
  });

  afterEach(() => jasmine.clock().uninstall());

  it('muestra un mensaje y lo oculta solo después de 4 segundos', () => {
    const fixture = TestBed.createComponent(Notificaciones);
    servicio.mostrar('Libro guardado');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.toast')!.classList).toContain('text-bg-success');
    expect(el.textContent).toContain('Libro guardado');

    jasmine.clock().tick(4001);
    fixture.detectChanges();
    expect(el.querySelector('.toast')).toBeNull();
  });

  it('permite cerrar un mensaje con el botón y usar otros tipos', () => {
    const fixture = TestBed.createComponent(Notificaciones);
    servicio.mostrar('Error al guardar', 'danger');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.toast')!.classList).toContain('text-bg-danger');

    (el.querySelector('.btn-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(servicio.lista().length).toBe(0);
  });
});
