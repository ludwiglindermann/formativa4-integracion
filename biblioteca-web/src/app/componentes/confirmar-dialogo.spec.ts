import { TestBed } from '@angular/core/testing';
import { ConfirmarDialogo } from './confirmar-dialogo';

describe('ConfirmarDialogo', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [ConfirmarDialogo] }));

  it('no se muestra cuando visible es false', () => {
    const fixture = TestBed.createComponent(ConfirmarDialogo);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.modal')).toBeNull();
  });

  it('muestra el mensaje y emite confirmar o cancelar', () => {
    const fixture = TestBed.createComponent(ConfirmarDialogo);
    fixture.componentRef.setInput('visible', true);
    fixture.componentRef.setInput('titulo', 'Eliminar libro');
    fixture.componentRef.setInput('mensaje', '¿Eliminar Ficciones?');
    const confirmado = jasmine.createSpy('confirmar');
    const cancelado = jasmine.createSpy('cancelar');
    fixture.componentInstance.confirmar.subscribe(confirmado);
    fixture.componentInstance.cancelar.subscribe(cancelado);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Eliminar libro');
    expect(el.textContent).toContain('¿Eliminar Ficciones?');
    (el.querySelector('.btn-danger') as HTMLButtonElement).click();
    (el.querySelector('.btn-outline-secondary') as HTMLButtonElement).click();
    expect(confirmado).toHaveBeenCalled();
    expect(cancelado).toHaveBeenCalled();
  });

  it('deshabilita los botones y muestra un indicador mientras se elimina', () => {
    const fixture = TestBed.createComponent(ConfirmarDialogo);
    fixture.componentRef.setInput('visible', true);
    fixture.componentRef.setInput('ocupado', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect((el.querySelector('.btn-danger') as HTMLButtonElement).disabled).toBeTrue();
    expect(el.querySelector('.spinner-border')).not.toBeNull();
  });
});
