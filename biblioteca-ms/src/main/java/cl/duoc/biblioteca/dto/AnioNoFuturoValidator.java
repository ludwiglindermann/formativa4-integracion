package cl.duoc.biblioteca.dto;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.time.Year;

/** Valida la anotacion @AnioNoFuturo. Un valor nulo lo rechaza @NotNull, no este validador. */
public class AnioNoFuturoValidator implements ConstraintValidator<AnioNoFuturo, Integer> {

    @Override
    public boolean isValid(Integer anio, ConstraintValidatorContext context) {
        return anio == null || anio <= Year.now().getValue();
    }
}
