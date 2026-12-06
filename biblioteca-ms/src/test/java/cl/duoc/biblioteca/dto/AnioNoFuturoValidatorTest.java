package cl.duoc.biblioteca.dto;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Year;
import org.junit.jupiter.api.Test;

/** Pruebas de la regla "el anio no puede ser posterior al actual" (igual que en Angular). */
class AnioNoFuturoValidatorTest {

    private final AnioNoFuturoValidator validador = new AnioNoFuturoValidator();
    private final int anioActual = Year.now().getValue();

    @Test
    void aceptaAniosPasadosYElAnioActual() {
        assertThat(validador.isValid(1944, null)).isTrue();
        assertThat(validador.isValid(anioActual, null)).isTrue();
    }

    @Test
    void rechazaAniosFuturos() {
        assertThat(validador.isValid(anioActual + 1, null)).isFalse();
    }

    @Test
    void dejaElValorNuloAlValidadorNotNull() {
        assertThat(validador.isValid(null, null)).isTrue();
    }
}
