package com.conectacaboverde.user.service;

import com.conectacaboverde.exception.EmailAlreadyExistsException;
import com.conectacaboverde.exception.InvalidCredentialsException;
import com.conectacaboverde.security.jwt.JwtService;
import com.conectacaboverde.user.dto.LoginRequestDTO;
import com.conectacaboverde.user.dto.LoginResponseDTO;
import com.conectacaboverde.user.dto.UserRequestDTO;
import com.conectacaboverde.user.dto.UserResponseDTO;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.entity.Role;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final com.conectacaboverde.user.profile.FavoriteRepository favorites;
    private final com.conectacaboverde.media.MediaCleanup cleanup;
    private final com.conectacaboverde.market.MarketService market;
    private final com.conectacaboverde.activity.ActivityService activities;
    private final com.conectacaboverde.admin.PlatformConfig config;
    private final com.conectacaboverde.admin.AuditService audit;

    // Constructor injection
    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       com.conectacaboverde.user.profile.FavoriteRepository favorites,
                       com.conectacaboverde.media.MediaCleanup cleanup, com.conectacaboverde.market.MarketService market, com.conectacaboverde.activity.ActivityService activities, com.conectacaboverde.admin.PlatformConfig config, com.conectacaboverde.admin.AuditService audit) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.favorites = favorites;
        this.cleanup = cleanup;
        this.market = market;this.activities=activities;this.config=config;this.audit=audit;
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(java.util.Locale.ROOT);
    }

    public UserResponseDTO createUser(UserRequestDTO requestDTO){
        if (!"true".equals(config.value("registration","true"))) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Registo temporariamente indisponível.");
        if (requestDTO.getRole() != null && requestDTO.getRole().canModerate()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é permitido criar uma conta de administrador pelo registo público");
        }


        String email = normalizeEmail(requestDTO.getEmail());

        if (!userRepository.findAllByEmailIgnoreCaseOrderById(email).isEmpty()) {
            throw new EmailAlreadyExistsException("Este e-mail já está registado");
        }
        User user = new User();
        user.setFullName(requestDTO.getFullName());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(requestDTO.getPassword()));
        user.setRole(requestDTO.getRole() == null ? Role.USER : requestDTO.getRole());
        user.setCreatedAt(java.time.LocalDateTime.now());
        user.setUpdatedAt(user.getCreatedAt());
        user.setSuspended(false);
        User savedUser;
        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            // Two simultaneous registrations: the unique constraint decides.
            throw new EmailAlreadyExistsException("Este e-mail já está registado");
        }
        UserResponseDTO responseDTO = new UserResponseDTO();
        responseDTO.setId(savedUser.getId());
        responseDTO.setFullName(savedUser.getFullName());
        responseDTO.setEmail(savedUser.getEmail());
        responseDTO.setRole(savedUser.getRole());
        responseDTO.setCreatedAt(savedUser.getCreatedAt());
        responseDTO.setUpdatedAt(savedUser.getUpdatedAt());

        return responseDTO;
    }

    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll().stream().map(user -> {
            UserResponseDTO dto = new UserResponseDTO();
            dto.setId(user.getId());
            dto.setFullName(user.getFullName());
            dto.setEmail(user.getEmail());
            dto.setRole(user.getRole());
            dto.setCreatedAt(user.getCreatedAt());
            dto.setUpdatedAt(user.getUpdatedAt());
            return dto;
        }).toList();
    }

    public UserResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilizador não encontrado"));
        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        return dto;
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteUser(Long id) {
        var user = userRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilizador não encontrado"));
        user = userRepository.lockByEmail(user.getEmail()).orElseThrow();
        if(user.getRole().canModerate()) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Não pode eliminar uma conta administrativa.");
        audit.record("DELETE","user",id.toString(),"Conta eliminada");
        favorites.removeUser(id);
        market.removeUser(id);activities.deleteOwner(id);
        if (user.getAvatarKey() != null) cleanup.removeAfterCommit(user.getAvatarKey());
        userRepository.delete(user);
        userRepository.flush();
    }

    public LoginResponseDTO login(LoginRequestDTO requestDTO) {

        String typed = requestDTO.getEmail().trim();
        // Older duplicates that differ only in capitals stay reachable: the exact spelling is tried first,
        // and the password decides which account opens.
        User user = userRepository.findAllByEmailIgnoreCaseOrderById(typed).stream()
                .sorted(java.util.Comparator.comparing(candidate -> !candidate.getEmail().equals(typed)))
                .filter(candidate -> !candidate.isSuspended()
                        && passwordEncoder.matches(requestDTO.getPassword(), candidate.getPassword()))
                .findFirst()
                .orElseThrow(() -> new InvalidCredentialsException("E-mail ou palavra-passe inválidos"));

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());

        return new LoginResponseDTO(token);
    }
}

