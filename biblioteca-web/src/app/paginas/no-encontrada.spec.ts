import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NoEncontrada } from './no-encontrada';

describe('NoEncontrada', () => {
  it('muestra el mensaje y un enlace al catálogo', async () => {
    await TestBed.configureTestingModule({ imports: [NoEncontrada], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(NoEncontrada);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Página no encontrada');
    expect(el.querySelector('a[href="/"]')).not.toBeNull();
  });
});
