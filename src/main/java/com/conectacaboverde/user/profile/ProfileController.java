package com.conectacaboverde.user.profile;

import com.conectacaboverde.business.dto.BusinessResponseDTO;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/me")
public class ProfileController {
    private final ProfileService profiles;
    public ProfileController(ProfileService profiles) { this.profiles = profiles; }
    @GetMapping public ProfileDTO get(Authentication auth) { return profiles.get(auth.getName()); }
    @PutMapping public ProfileDTO update(Authentication auth, @Valid @RequestBody ProfileDTO.Update body) {
        return profiles.update(auth.getName(), body);
    }
    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileDTO upload(Authentication auth, @RequestParam("file") MultipartFile file) { return profiles.upload(auth.getName(), file); }
    @GetMapping("/avatar") public ResponseEntity<byte[]> photo(Authentication auth) {
        var image = profiles.photo(auth.getName());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(image.contentType())).body(image.bytes());
    }
    @DeleteMapping("/avatar") public ProfileDTO removePhoto(Authentication auth) { return profiles.deletePhoto(auth.getName()); }
    @GetMapping("/favorites") public List<BusinessResponseDTO> saved(Authentication auth) { return profiles.saved(auth.getName()); }
    @PutMapping("/favorites/businesses/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(Authentication auth, @PathVariable Long id) { profiles.save(auth.getName(), id); }
    @DeleteMapping("/favorites/businesses/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unsave(Authentication auth, @PathVariable Long id) { profiles.unsave(auth.getName(), id); }
}
