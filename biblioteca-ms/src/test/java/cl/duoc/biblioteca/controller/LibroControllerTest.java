package cl.duoc.biblioteca.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.duoc.biblioteca.comun.excepcion.ManejadorErrores;
import cl.duoc.biblioteca.comun.excepcion.RecursoNoEncontradoException;
import cl.duoc.biblioteca.dto.LibroRequest;
import cl.duoc.biblioteca.dto.LibroResponse;
import cl.duoc.biblioteca.service.LibroService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

/** Pruebas de los 5 endpoints del CRUD y de las respuestas de error en JSON. */
@ExtendWith(MockitoExtension.class)
class LibroControllerTest {

    @Mock
    private LibroService libroService;

    private MockMvc mvc;

    private final LibroResponse ficciones = new LibroResponse(1L, "Ficciones", "Jorge Luis Borges", 1944, "Cuento");
    private static final String JSON_VALIDO =
            "{\"titulo\":\"Ficciones\",\"autor\":\"Jorge Luis Borges\",\"anioPublicacion\":1944,\"genero\":\"Cuento\"}";

    @BeforeEach
    void preparar() {
        mvc = MockMvcBuilders.standaloneSetup(new LibroController(libroService))
                .setControllerAdvice(new ManejadorErrores())
                .build();
    }

    @Test
    void getListaLosLibros() throws Exception {
        when(libroService.listar()).thenReturn(List.of(ficciones));

        mvc.perform(get("/api/libros"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].titulo").value("Ficciones"));
    }

    @Test
    void getPorIdDevuelveElLibro() throws Exception {
        when(libroService.obtener(1L)).thenReturn(ficciones);

        mvc.perform(get("/api/libros/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.autor").value("Jorge Luis Borges"));
    }

    @Test
    void getPorIdInexistenteResponde404() throws Exception {
        when(libroService.obtener(99L)).thenThrow(new RecursoNoEncontradoException("No se encontro el libro con ID 99"));

        mvc.perform(get("/api/libros/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.estado").value(404));
    }

    @Test
    void postCreaElLibroYResponde201() throws Exception {
        when(libroService.crear(any(LibroRequest.class))).thenReturn(ficciones);

        mvc.perform(post("/api/libros").contentType(MediaType.APPLICATION_JSON).content(JSON_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void postConDatosInvalidosResponde400ConLosCampos() throws Exception {
        mvc.perform(post("/api/libros").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"\",\"autor\":\"Borges\",\"anioPublicacion\":50,\"genero\":\"Cuento\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.titulo").exists())
                .andExpect(jsonPath("$.campos.anioPublicacion").exists());
    }

    @Test
    void postConAnioFuturoOTextosMuyCortosResponde400() throws Exception {
        mvc.perform(post("/api/libros").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"R\",\"autor\":\"Jo\",\"anioPublicacion\":3000,\"genero\":\"Novela\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.titulo").exists())
                .andExpect(jsonPath("$.campos.autor").exists())
                .andExpect(jsonPath("$.campos.anioPublicacion").exists());
    }

    @Test
    void putActualizaElLibro() throws Exception {
        when(libroService.actualizar(eq(1L), any(LibroRequest.class))).thenReturn(ficciones);

        mvc.perform(put("/api/libros/1").contentType(MediaType.APPLICATION_JSON).content(JSON_VALIDO))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Ficciones"));
    }

    @Test
    void deleteEliminaYResponde204() throws Exception {
        mvc.perform(delete("/api/libros/1")).andExpect(status().isNoContent());

        verify(libroService).eliminar(1L);
    }

    @Test
    void deleteInexistenteResponde404() throws Exception {
        doThrow(new RecursoNoEncontradoException("No se encontro el libro con ID 99")).when(libroService).eliminar(99L);

        mvc.perform(delete("/api/libros/99")).andExpect(status().isNotFound());
    }
}
