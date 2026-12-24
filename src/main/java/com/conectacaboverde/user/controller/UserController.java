package com.conectacaboverde.user.controller;

import com.conectacaboverde.user.dto.LoginRequestDTO;
import com.conectacaboverde.user.dto.LoginResponseDTO;
import com.conectacaboverde.user.dto.UserRequestDTO;
import com.conectacaboverde.user.dto.UserResponseDTO;
import com.conectacaboverde.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public UserResponseDTO createUser(@Valid @RequestBody UserRequestDTO requestDTO) {
        return userService.createUser(requestDTO);
    }

    @GetMapping
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public UserResponseDTO getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Long id, Authentication authentication) {
        if (userService.getUserById(id).getEmail().equals(authentication.getName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não pode eliminar a sua própria conta");
        }
        try {
            userService.deleteUser(id);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este utilizador ainda possui negócios");
        }
        return "Utilizador eliminado com sucesso";
    }

    @PostMapping("/login")
    public LoginResponseDTO login(@RequestBody @Valid LoginRequestDTO requestDTO) {
        return userService.login(requestDTO);
    }
}
