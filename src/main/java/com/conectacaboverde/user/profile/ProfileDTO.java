package com.conectacaboverde.user.profile;

import jakarta.validation.constraints.*;
import com.conectacaboverde.user.entity.Role;

public record ProfileDTO(Long id, String fullName, String email, Role role, String biography,
                         String country, String region, String city, String phone, boolean hasAvatar,
                         long businessCount) {
    public record Update(
        @NotBlank(message = "Introduza o seu nome.") @Size(max = 150, message = "O nome pode ter até 150 caracteres.") String fullName,
        @Size(max = 1000, message = "A biografia pode ter até 1000 caracteres.") String biography, @Size(max = 2, message = "Selecione um país válido.") String country,
        @Size(max = 100, message = "Selecione uma região válida.") String region, @Size(max = 100, message = "Selecione uma localidade válida.") String city,
        @Size(max = 40, message = "O telefone pode ter até 40 caracteres.") String phone) {}
}
