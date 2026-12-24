package com.conectacaboverde.search;

import com.conectacaboverde.business.entity.MapVisibility;
import com.conectacaboverde.catalog.service.CatalogLabels;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.Semaphore;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class BusinessSearchService {
    public record Hit(String id, String title, String description, String category, String subcategory,
            String region, String city, String place, String href, String image, LocalDateTime publishedAt,
            int score, boolean mapEligible, boolean example) {}
    public record Result(List<Hit> items, long total, Map<String, Long> categories) {}
    private static final int CHUNK = 200, MAX_LIMIT = 240;
    private final BusinessSearchRepository repository;
    private final Semaphore concurrent = new Semaphore(4);
    public BusinessSearchService(BusinessSearchRepository repository) { this.repository = repository; }
    private static String text(String s) { return s == null ? "" : s; }
    private static String join(String... fields) { return String.join(" ", Arrays.stream(fields).filter(Objects::nonNull).toList()); }
    private static String shorter(String s) { if (s == null) return ""; return s.length() <= 220 ? s : s.substring(0, 217) + "…"; }
    @Transactional(readOnly = true)
    public Result search(String query, String region, String city, String category, String sort, int limit, boolean demo) {
        if (query.length() > 150 || region.length() > 100 || city.length() > 100 || category.length() > 150 ||
                limit < 1 || limit > MAX_LIMIT || !Set.of("relevance", "newest", "title").contains(sort) ||
                (!city.isEmpty() && region.isEmpty()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Parâmetros de pesquisa inválidos.");
        if (!concurrent.tryAcquire()) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Pesquisa ocupada. Tente novamente.");
        try {
            Comparator<Hit> order = switch (sort) {
                case "title" -> Comparator.comparing(h -> SearchRanking.normalize(h.title()));
                case "newest" -> Comparator.comparing(Hit::publishedAt, Comparator.nullsLast(Comparator.reverseOrder()));
                default -> Comparator.comparingInt(Hit::score).reversed();
            };
            order = order.thenComparing(Hit::id);
            var top = new PriorityQueue<Hit>(order.reversed());
            var categories = new HashMap<String, Long>();
            long total = 0, after = 0;
            while (true) {
                var rows = repository.scan(after, region, city, PageRequest.of(0, CHUNK));
                for (var row : rows) {
                    after = row.getId();
                    // Some built-in names are stored in English: show the Portuguese one, and still find either.
                    String cat = row.getCategory() == null ? "Outros" : CatalogLabels.displayName(row.getCategoryId(), row.getCategory());
                    String sub = row.getSubcategory() == null ? "" : CatalogLabels.displayName(row.getSubcategoryId(), row.getSubcategory());
                    String place = String.join(", ", java.util.stream.Stream.of(row.getCityName(), row.getRegionName()).filter(Objects::nonNull).distinct().toList());
                    int score = SearchRanking.score(query, row.getTitle(), join(cat, sub, row.getCategory(), row.getSubcategory()), join(row.getDescription(), row.getTagline(), row.getServices()), place);
                    if (score < 0) continue;
                    categories.merge(cat, 1L, Long::sum);
                    if (!category.isEmpty() && !category.equals(cat) && !category.equals(row.getCategory())) continue;
                    total++;
                    boolean example = demo && text(row.getTitle()).endsWith("(exemplo)");
                    var hit = new Hit("business:" + row.getId(), row.getTitle(), shorter(row.getTagline() != null && !row.getTagline().isBlank() ? row.getTagline() : row.getDescription()),
                            cat, sub, text(row.getRegion()), text(row.getCity()), place,
                            "/businesses/" + row.getId(), null, row.getCreatedAt(), score,
                            !text(row.getCity()).isEmpty() && (row.getMapVisibility() == MapVisibility.PUBLIC || row.getMapVisibility() == MapVisibility.AREA || (example && row.getMapVisibility() == null)), example);
                    top.add(hit);
                    if (top.size() > limit) top.poll();
                }
                if (rows.size() < CHUNK) break;
            }
            var hits = new ArrayList<>(top);
            hits.sort(order);
            var images = new HashMap<Long, BusinessSearchRepository.ImageRow>();
            var ids = hits.stream().map(h -> Long.valueOf(h.id().substring(9))).toList();
            if (!ids.isEmpty()) for (var img : repository.thumbnails(ids)) {
                var previous = images.get(img.getBusinessId());
                if (previous == null || priority(img.getImageType()) < priority(previous.getImageType())) images.put(img.getBusinessId(), img);
            }
            var result = hits.stream().map(h -> {
                var img = images.get(Long.valueOf(h.id().substring(9)));
                return new Hit(h.id(), h.title(), h.description(), h.category(), h.subcategory(), h.region(), h.city(), h.place(), h.href(),
                    img == null ? null : "/api/backend/businesses/" + img.getBusinessId() + "/images/" + img.getImageId() + "/thumbnail",
                    h.publishedAt(), h.score(), h.mapEligible(), h.example());
            }).toList();
            return new Result(result, total, categories);
        } finally { concurrent.release(); }
    }
    private static int priority(com.conectacaboverde.business.image.ImageType imageType) {
        return imageType == com.conectacaboverde.business.image.ImageType.COVER ? 0 : imageType == com.conectacaboverde.business.image.ImageType.LOGO ? 1 : 2;
    }
}
