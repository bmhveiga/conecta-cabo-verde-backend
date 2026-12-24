package com.conectacaboverde.business.image;

import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/businesses/{businessId}/images")
public class BusinessImageController {
    private final BusinessImageService service;
    public BusinessImageController(BusinessImageService service) { this.service = service; }

    @GetMapping
    public List<BusinessImageDTO> list(@PathVariable Long businessId, Authentication auth) {
        return service.list(businessId, auth);
    }

    @PostMapping(value = "/{type:LOGO|COVER|GALLERY}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public BusinessImageDTO upload(@PathVariable Long businessId, @PathVariable ImageType type,
                                   @RequestParam("file") MultipartFile file, Authentication auth) {
        return service.upload(businessId, type, file, auth);
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> full(@PathVariable Long businessId, @PathVariable String id, Authentication auth) {
        return respond(service.content(businessId, id, false, auth));
    }

    @GetMapping("/{id}/thumbnail")
    public ResponseEntity<byte[]> thumbnail(@PathVariable Long businessId, @PathVariable String id, Authentication auth) {
        return respond(service.content(businessId, id, true, auth));
    }

    private ResponseEntity<byte[]> respond(BusinessImageService.Content content) {
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(content.contentType()))
                .cacheControl(CacheControl.noStore()).header("X-Content-Type-Options", "nosniff")
                .body(content.bytes());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long businessId, @PathVariable String id, Authentication auth) {
        service.delete(businessId, id, auth);
    }

    public record Order(List<String> ids) {}

    @PutMapping("/order")
    public List<BusinessImageDTO> reorder(@PathVariable Long businessId, @RequestBody Order order, Authentication auth) {
        return service.reorder(businessId, order.ids(), auth);
    }
}
