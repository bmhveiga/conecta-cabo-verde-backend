package com.conectacaboverde.user.dto;

import com.conectacaboverde.user.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UserRequestDTO {

    @NotBlank(message = "O nome completo é obrigatório.")
    private String fullName;

    @NotBlank(message = "O e-mail é obrigatório.")
    @Email(message = "Introduza um e-mail válido.")
    private String email;


    @NotBlank(message = "A palavra-passe é obrigatória.")
    @Size(min = 6, message = "A palavra-passe deve ter pelo menos 6 caracteres.")
    private String password;

    @NotNull(message = "O perfil é obrigatório.")
    private Role role;


    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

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

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
