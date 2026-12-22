package com.conectacaboverde.search;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/search")
public class BusinessSearchController {
    private final BusinessSearchService service;
    private final Environment env;
    public BusinessSearchController(BusinessSearchService service, Environment env) { this.service = service; this.env = env; }
    @GetMapping
    public BusinessSearchService.Result search(@RequestParam(defaultValue="") String q,
        @RequestParam(defaultValue="") String region, @RequestParam(defaultValue="") String city,
        @RequestParam(defaultValue="") String category, @RequestParam(defaultValue="relevance") String sort,
        @RequestParam(defaultValue="12") int limit) {
        boolean demo = env.acceptsProfiles(Profiles.of("demo"));
        String flag = env.getProperty("conecta.search.enabled");
        if (!(flag == null ? demo : "true".equalsIgnoreCase(flag.trim()))) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return service.search(q, region, city, category, sort, limit, demo);
    }
}
