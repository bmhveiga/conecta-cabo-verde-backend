package com.conectacaboverde.catalog.dto;

import java.util.List;

public record CatalogResponse(List<CategoryOption> categories, List<IslandOption> islands) {
    public record Option(String id, String name) {}
    public record CategoryOption(String id, String name, List<Option> subcategories) {}
    public record IslandOption(String id, String name, boolean inhabited, List<Option> municipalities) {}
}
