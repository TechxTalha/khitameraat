package com.muhaimintech.boilerplate.media.dto;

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
        Instant createdAt
) {
    public static MediaAssetResponseDto from(MediaAsset asset, String publicUrlPrefix) {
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
                asset.getCreatedAt()
        );
    }
}
