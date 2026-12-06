import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LibrosFacade } from '../servicios/libros.facade';
import { LibroFormulario } from './libro-formulario';

describe('LibroFormulario', () => {
  let fixture: ComponentFixture<LibroFormulario>;
  let facade: jasmine.SpyObj<LibrosFacade>;

  beforeEach(async () => {
    facade = jasmine.createSpyObj<LibrosFacade>('LibrosFacade', ['crear', 'actualizar', 'obtener'], { generos: (() => ['Cuento']) as LibrosFacade['generos'] });
    await TestBed.configureTestingModule({
      imports: [LibroFormulario],
      providers: [provideRouter([]), { provide: LibrosFacade, useValue: facade }],
    }).compileComponents();
    fixture = TestBed.createComponent(LibroFormulario);
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  const texto = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('muestra "Agregar libro" cuando no hay id', () => {
    expect(texto()).toContain('Agregar libro');
  });

  it('no envía el formulario vacío y muestra los errores de cada campo', async () => {
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(facade.crear).not.toHaveBeenCalled();
    expect(texto()).toContain('El título es obligatorio.');
    expect(texto()).toContain('El año es obligatorio.');
  });

  it('envía los datos válidos a la fachada (POST)', async () => {
    facade.crear.and.resolveTo({ ok: true, mensaje: 'ok', dato: { id: 9, titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' } });
    fixture.componentInstance.form.setValue({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    await fixture.componentInstance.guardar();
    expect(facade.crear).toHaveBeenCalledWith({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
  });

  it('muestra los errores por campo que devuelve el microservicio', async () => {
    facade.crear.and.resolveTo({ ok: false, mensaje: 'Los datos enviados no son validos', campos: { autor: 'El autor no puede superar los 150 caracteres' } });
    fixture.componentInstance.form.setValue({ titulo: 'Rayuela', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    await fixture.componentInstance.guardar();
    fixture.detectChanges();
    expect(texto()).toContain('El autor no puede superar los 150 caracteres');
  });

  it('si el formulario es inválido al guardar, no llama a la fachada', async () => {
    fixture.componentInstance.form.setValue({ titulo: 'R', autor: 'Julio Cortázar', anioPublicacion: 1963, genero: 'Novela' });
    await fixture.componentInstance.guardar();
    expect(facade.crear).not.toHaveBeenCalled();
    expect(fixture.componentInstance.error()).toBe('Revisa los campos marcados en rojo.');
    expect(fixture.componentInstance.invalido('titulo')).toBeTrue();
  });
});

describe('LibroFormulario en modo edición', () => {
  let fixture: ComponentFixture<LibroFormulario>;
  let facade: jasmine.SpyObj<LibrosFacade>;
  let navegar: jasmine.Spy;
  const libro = { id: 3, titulo: 'Ficciones', autor: 'Jorge Luis Borges', anioPublicacion: 1944, genero: 'Cuento' };

  async function crear(): Promise<HTMLElement> {
    fixture = TestBed.createComponent(LibroFormulario);
    fixture.componentRef.setInput('id', '3');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(async () => {
    facade = jasmine.createSpyObj<LibrosFacade>('LibrosFacade', ['crear', 'actualizar', 'obtener'], { generos: (() => ['Cuento']) as LibrosFacade['generos'] });
    await TestBed.configureTestingModule({
      imports: [LibroFormulario],
      providers: [provideRouter([]), { provide: LibrosFacade, useValue: facade }],
    }).compileComponents();
    navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('carga el libro desde el microservicio y lo muestra en el formulario', async () => {
    facade.obtener.and.resolveTo({ ok: true, mensaje: '', dato: libro });
    const el = await crear();
    expect(facade.obtener).toHaveBeenCalledWith(3);
    expect(el.textContent).toContain('Editar libro');
    expect((el.querySelector('#titulo') as HTMLInputElement).value).toBe('Ficciones');
  });

  it('guarda los cambios con PUT y vuelve al detalle', async () => {
    facade.obtener.and.resolveTo({ ok: true, mensaje: '', dato: libro });
    facade.actualizar.and.resolveTo({ ok: true, mensaje: 'Se actualizó', dato: { ...libro, titulo: 'El Aleph' } });
    await crear();
    fixture.componentInstance.form.controls.titulo.setValue('El Aleph');
    await fixture.componentInstance.guardar();
    expect(facade.actualizar).toHaveBeenCalledWith(3, jasmine.objectContaining({ titulo: 'El Aleph' }));
    expect(navegar).toHaveBeenCalledWith(['/libros', 3]);
  });

  it('si el libro no existe, muestra el error y deshabilita el formulario y el botón Guardar', async () => {
    facade.obtener.and.resolveTo({ ok: false, mensaje: 'El libro no existe o ya fue eliminado.' });
    const el = await crear();
    expect(el.textContent).toContain('El libro no existe o ya fue eliminado.');
    expect(fixture.componentInstance.form.disabled).toBeTrue();
    expect((el.querySelector('button[type=submit]') as HTMLButtonElement).disabled).toBeTrue();
  });
});

