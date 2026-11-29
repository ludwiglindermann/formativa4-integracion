package cl.duoc.biblioteca.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import cl.duoc.biblioteca.comun.excepcion.RecursoNoEncontradoException;
import cl.duoc.biblioteca.dto.LibroRequest;
import cl.duoc.biblioteca.dto.LibroResponse;
import cl.duoc.biblioteca.model.Libro;
import cl.duoc.biblioteca.repository.LibroRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

/** Pruebas unitarias del servicio de libros (Template Method + Builder), sin base de datos. */
@ExtendWith(MockitoExtension.class)
class LibroServiceTest {

    @Mock
    private LibroRepository libroRepository;

    private LibroService libroService;

    @BeforeEach
    void preparar() {
        libroService = new LibroService(libroRepository);
    }

    private static Libro libro(long id, String titulo) {
        Libro libro = Libro.builder().titulo(titulo).autor("Jorge Luis Borges").anioPublicacion(1944).genero("Cuento").build();
        ReflectionTestUtils.setField(libro, "id", id);
        return libro;
    }

    @Test
    void listarDevuelveTodosLosLibros() {
        when(libroRepository.findAll()).thenReturn(List.of(libro(1, "Ficciones"), libro(2, "El Aleph")));

        List<LibroResponse> libros = libroService.listar();

        assertThat(libros).extracting(LibroResponse::titulo).containsExactly("Ficciones", "El Aleph");
    }

    @Test
    void obtenerDevuelveElLibroCuandoExiste() {
        when(libroRepository.findById(1L)).thenReturn(Optional.of(libro(1, "Ficciones")));

        LibroResponse respuesta = libroService.obtener(1L);

        assertThat(respuesta.id()).isEqualTo(1L);
        assertThat(respuesta.autor()).isEqualTo("Jorge Luis Borges");
    }

    @Test
    void obtenerLanzaExcepcionCuandoNoExiste() {
        when(libroRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> libroService.obtener(99L))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessageContaining("99");
    }

    @Test
    void crearConstruyeElLibroConBuilderYLoGuarda() {
        when(libroRepository.save(any(Libro.class))).thenAnswer(inv -> {
            Libro guardado = inv.getArgument(0);
            ReflectionTestUtils.setField(guardado, "id", 6L);
            return guardado;
        });

        LibroResponse creado = libroService.crear(new LibroRequest("Rayuela", "Julio Cortazar", 1963, "Novela"));

        assertThat(creado).isEqualTo(new LibroResponse(6L, "Rayuela", "Julio Cortazar", 1963, "Novela"));
    }

    @Test
    void actualizarModificaLosDatosDelLibro() {
        Libro existente = libro(1, "Ficciones");
        when(libroRepository.findById(1L)).thenReturn(Optional.of(existente));
        when(libroRepository.save(existente)).thenReturn(existente);

        LibroResponse actualizado = libroService.actualizar(1L,
                new LibroRequest("Ficciones (1956)", "Jorge Luis Borges", 1956, "Cuento"));

        assertThat(actualizado.titulo()).isEqualTo("Ficciones (1956)");
        assertThat(actualizado.anioPublicacion()).isEqualTo(1956);
    }

    @Test
    void actualizarUnLibroInexistenteNoGuardaNada() {
        when(libroRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> libroService.actualizar(99L, new LibroRequest("X", "Y", 2000, "Z")))
                .isInstanceOf(RecursoNoEncontradoException.class);
        verify(libroRepository, never()).save(any());
    }

    @Test
    void eliminarBorraElLibroExistente() {
        Libro existente = libro(1, "Ficciones");
        when(libroRepository.findById(1L)).thenReturn(Optional.of(existente));

        libroService.eliminar(1L);

        verify(libroRepository).delete(existente);
    }
}
