package com.conectacaboverde.catalog.service;

import com.conectacaboverde.catalog.dto.CatalogResponse;
import com.conectacaboverde.catalog.dto.CatalogResponse.*;
import com.conectacaboverde.catalog.entity.*;
import com.conectacaboverde.catalog.repository.*;
import com.conectacaboverde.exception.InvalidClassificationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;

@Service
public class CatalogService {
    private final BusinessCategoryRepository categories;
    private final BusinessSubcategoryRepository subcategories;
    private final IslandRepository islands;
    private final MunicipalityRepository municipalities;

    public CatalogService(BusinessCategoryRepository categories, BusinessSubcategoryRepository subcategories,
                          IslandRepository islands, MunicipalityRepository municipalities) {
        this.categories = categories;
        this.subcategories = subcategories;
        this.islands = islands;
        this.municipalities = municipalities;
    }

    @Transactional(readOnly = true)
    public CatalogResponse getCatalog() {
        var subs = subcategories.findAll();
        var towns = municipalities.findAll();
        return new CatalogResponse(
                categories.findAll().stream().filter(c->!c.isArchived()).sorted(Comparator.comparingInt(BusinessCategory::getSortOrder).thenComparing((BusinessCategory category) -> CatalogLabels.displayName(category.getId(), category.getName()), java.text.Collator.getInstance(java.util.Locale.forLanguageTag("pt"))))
                        .map(category -> new CategoryOption(category.getId(), CatalogLabels.displayName(category.getId(), category.getName()),
                                subs.stream().filter(sub -> !sub.isArchived()&&sub.getCategory().getId().equals(category.getId()))
                                        .sorted(Comparator.comparingInt(BusinessSubcategory::getSortOrder).thenComparing((BusinessSubcategory sub) -> CatalogLabels.displayName(sub.getId(), sub.getName()), java.text.Collator.getInstance(java.util.Locale.forLanguageTag("pt"))))
                                        .map(sub -> new Option(sub.getId(), CatalogLabels.displayName(sub.getId(), sub.getName()))).toList())).toList(),
                islands.findAll().stream().sorted(Comparator.comparing(Island::getName))
                        .map(island -> new IslandOption(island.getId(), island.getName(), island.isInhabited(),
                                towns.stream().filter(town -> town.getIsland().getId().equals(island.getId()))
                                        .sorted(Comparator.comparing(Municipality::getName))
                                        .map(town -> new Option(town.getId(), town.getName())).toList())).toList()
        );
    }

    public Classification resolve(String categoryId, String subcategoryId, String islandId, String municipalityId) {
        var sub = subcategories.findById(subcategoryId)
                .orElseThrow(() -> new InvalidClassificationException("Selecione uma subcategoria válida."));
        if (sub.isArchived()||sub.getCategory().isArchived()||!sub.getCategory().getId().equals(categoryId)) {
            throw new InvalidClassificationException("A subcategoria deve pertencer à categoria selecionada.");
        }
        var municipality = municipalities.findById(municipalityId)
                .orElseThrow(() -> new InvalidClassificationException("Selecione um município válido."));
        if (!municipality.getIsland().getId().equals(islandId) || !municipality.getIsland().isInhabited()) {
            throw new InvalidClassificationException("O município deve pertencer à ilha habitada selecionada.");
        }
        return new Classification(sub, municipality);
    }

    public record Classification(BusinessSubcategory subcategory, Municipality municipality) {}
}

