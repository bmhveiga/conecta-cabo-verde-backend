package com.conectacaboverde.search;

import java.text.Normalizer;
import java.util.Locale;

public final class SearchRanking {
    private SearchRanking() {}
    public static String normalize(String value) {
        if (value == null) return "";
        return Normalizer.normalize(value, Normalizer.Form.NFD).replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+", " ").trim();
    }
    public static int score(String query, String title, String category, String description, String place) {
        String q = normalize(query), t = normalize(title), c = normalize(category), d = normalize(description), p = normalize(place);
        if (q.isEmpty()) return 0;
        int score = t.equals(q) ? 100 : t.contains(q) ? 35 : 0;
        for (String token : q.split(" ")) {
            if (t.contains(token)) score += 12;
            else if (c.contains(token)) score += 8;
            else if (p.contains(token)) score += 5;
            else if (d.contains(token)) score += 2;
            else return -1;
        }
        return score;
    }
}
