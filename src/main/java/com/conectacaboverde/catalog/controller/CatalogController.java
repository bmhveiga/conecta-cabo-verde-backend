package com.conectacaboverde.catalog.controller;

import com.conectacaboverde.catalog.dto.CatalogResponse;
import com.conectacaboverde.catalog.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CatalogController {
    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/api/catalog")
    public CatalogResponse getCatalog() {
        return catalog.getCatalog();
    }
}
