package com.muhaimintech.boilerplate.media.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.muhaimintech.boilerplate.media.model.MediaAsset;

import java.time.Instant;

public record MediaAssetResponseDto(
        Long id,
        String url,
        String thumbUrl,
        String originalFilename,
        String mimeType,
        int width,
        int height,
        int thumbWidth,
        int thumbHeight,
        long sizeBytes,
        long thumbSizeBytes,
        String altText,
        Instant createdAt,
        @JsonInclude(JsonInclude.Include.NON_NULL)
        Long referenceCount
) {
    public static MediaAssetResponseDto from(MediaAsset asset, String publicUrlPrefix) {
        return from(asset, publicUrlPrefix, null);
    }

    public static MediaAssetResponseDto from(MediaAsset asset, String publicUrlPrefix, Long referenceCount) {
        String prefix = publicUrlPrefix.endsWith("/")
                ? publicUrlPrefix.substring(0, publicUrlPrefix.length() - 1)
                : publicUrlPrefix;
        return new MediaAssetResponseDto(
                asset.getId(),
                prefix + "/" + asset.getStorageKey(),
                prefix + "/" + asset.getThumbStorageKey(),
                asset.getOriginalFilename(),
                asset.getMimeType(),
                asset.getWidth(),
                asset.getHeight(),
                asset.getThumbWidth(),
                asset.getThumbHeight(),
                asset.getSizeBytes(),
                asset.getThumbSizeBytes(),
                asset.getAltText(),
                asset.getCreatedAt(),
                referenceCount
        );
    }
}
