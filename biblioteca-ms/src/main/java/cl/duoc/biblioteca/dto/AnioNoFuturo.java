package cl.duoc.biblioteca.dto;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * El anio no puede ser mayor que el anio actual (solo se registran libros ya publicados).
 * Es la misma regla que aplica el formulario de Angular, para que los datos se validen
 * igual si llegan desde la app o directamente desde Postman.
 */
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = AnioNoFuturoValidator.class)
public @interface AnioNoFuturo {

    String message() default "El anio de publicacion no puede ser posterior al anio actual";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
