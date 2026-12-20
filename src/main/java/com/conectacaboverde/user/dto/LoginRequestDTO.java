package com.conectacaboverde.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class LoginRequestDTO {

    @NotBlank(message = "O e-mail é obrigatório.")
    @Email(message = "Introduza um e-mail válido.")
    private String email;

    @NotBlank(message = "A palavra-passe é obrigatória.")
    private String password;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
