package cl.duoc.biblioteca.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Datos de entrada para crear o actualizar un libro. */
public record LibroRequest(

        @NotBlank(message = "El titulo es obligatorio")
        @Size(min = 2, max = 200, message = "El titulo debe tener entre 2 y 200 caracteres")
        String titulo,

        @NotBlank(message = "El autor es obligatorio")
        @Size(min = 3, max = 150, message = "El autor debe tener entre 3 y 150 caracteres")
        String autor,

        @NotNull(message = "El anio de publicacion es obligatorio")
        @Min(value = 1000, message = "El anio de publicacion no es valido")
        @AnioNoFuturo
        Integer anioPublicacion,

        @NotBlank(message = "El genero es obligatorio")
        @Size(min = 3, max = 80, message = "El genero debe tener entre 3 y 80 caracteres")
        String genero) {
}
