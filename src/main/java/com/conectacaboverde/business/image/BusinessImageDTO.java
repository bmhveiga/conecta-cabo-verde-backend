package com.conectacaboverde.business.image;

import java.time.Instant;

public record BusinessImageDTO(String id, ImageType type, int position, String contentType,
                               int width, int height, long sizeBytes, Instant uploadedAt,
                               String url, String thumbnailUrl) {
    static BusinessImageDTO from(BusinessImage image) {
        String url = "/api/businesses/" + image.business.getId() + "/images/" + image.id;
        return new BusinessImageDTO(image.id, image.type, image.position, image.contentType,
                image.width, image.height, image.sizeBytes, image.uploadedAt, url, url + "/thumbnail");
    }
}
