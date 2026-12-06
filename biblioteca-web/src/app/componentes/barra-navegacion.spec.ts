import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BarraNavegacion } from './barra-navegacion';

describe('BarraNavegacion', () => {
  it('muestra la marca y abre/cierra el menú en pantallas pequeñas', async () => {
    await TestBed.configureTestingModule({ imports: [BarraNavegacion], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(BarraNavegacion);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Biblioteca');
    expect(el.querySelector('a[href="/libros/nuevo"]')).not.toBeNull();

    const boton = el.querySelector('.navbar-toggler') as HTMLButtonElement;
    boton.click();
    fixture.detectChanges();
    expect(el.querySelector('.navbar-collapse')!.classList).toContain('show');
    expect(boton.getAttribute('aria-expanded')).toBe('true');

    (el.querySelector('a.btn-acento') as HTMLAnchorElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.navbar-collapse')!.classList).not.toContain('show');
  });
});
