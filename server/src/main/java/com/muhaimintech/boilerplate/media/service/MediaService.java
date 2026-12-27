package com.muhaimintech.boilerplate.media.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.media.dto.MediaAssetResponseDto;
import com.muhaimintech.boilerplate.media.model.MediaAsset;
import com.muhaimintech.boilerplate.media.repository.MediaAssetRepository;
import com.sksamuel.scrimage.ImmutableImage;
import com.sksamuel.scrimage.webp.WebpWriter;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class MediaService {

    private static final Logger log = LoggerFactory.getLogger(MediaService.class);
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final long MAX_SOURCE_PIXELS = 50_000_000L;

    private final MediaAssetRepository mediaAssetRepository;
    private final Path uploadRoot;
    private final String publicUrlPrefix;
    private final int maxDimension;
    private final int thumbDimension;
    private final int webpQuality;

    public MediaService(
            MediaAssetRepository mediaAssetRepository,
            @Value("${app.media.upload-dir}") String uploadDir,
            @Value("${app.media.public-url-prefix:/uploads}") String publicUrlPrefix,
            @Value("${app.media.max-dimension:1600}") int maxDimension,
            @Value("${app.media.thumb-dimension:600}") int thumbDimension,
            @Value("${app.media.webp-quality:82}") int webpQuality
    ) {
        this.mediaAssetRepository = mediaAssetRepository;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.publicUrlPrefix = publicUrlPrefix;
        this.maxDimension = maxDimension;
        this.thumbDimension = thumbDimension;
        this.webpQuality = webpQuality;
    }

    @PostConstruct
    void ensureUploadDirectoryExists() throws IOException {
        Files.createDirectories(uploadRoot);
    }

    public String getPublicUrlPrefix() {
        return publicUrlPrefix;
    }

    @Transactional(readOnly = true)
    public PagedResponse<MediaAssetResponseDto> listAssets(Pageable pageable) {
        return listAssets(pageable, false);
    }

    @Transactional(readOnly = true)
    public PagedResponse<MediaAssetResponseDto> listAssets(Pageable pageable, boolean unusedOnly) {
        Page<MediaAsset> pageResult = unusedOnly
                ? mediaAssetRepository.findUnusedAssets(PageRequest.of(pageable.getPageNumber(), pageable.getPageSize()))
                : mediaAssetRepository.findAll(pageable);

        List<Long> ids = pageResult.getContent().stream().map(MediaAsset::getId).toList();
        Map<Long, Long> refCounts = new HashMap<>();
        if (!unusedOnly && !ids.isEmpty()) {
            for (Object[] row : mediaAssetRepository.countReferencesBatch(ids)) {
                if (row[0] instanceof Number idNum && row[1] instanceof Number cntNum) {
                    refCounts.put(idNum.longValue(), cntNum.longValue());
                }
            }
        }

        return PagedResponse.from(
                pageResult.map(asset -> MediaAssetResponseDto.from(
                        asset,
                        publicUrlPrefix,
                        unusedOnly ? 0L : refCounts.getOrDefault(asset.getId(), 0L)
                ))
        );
    }

    @Transactional(readOnly = true)
    public MediaAsset getAssetEntity(Long id) {
        return mediaAssetRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Media asset not found: " + id));
    }

    @Transactional
    public MediaAssetResponseDto uploadImage(MultipartFile file, String altText, Integer uploaderUserId) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image file is required.");
        }

        String contentType = file.getContentType();
        byte[] rawBytes;
        try {
            rawBytes = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file.");
        }

        return processAndStoreBytes(rawBytes, file.getOriginalFilename(), contentType, altText, uploaderUserId);
    }

    @Transactional
    public MediaAssetResponseDto uploadImageBytes(
            byte[] rawBytes,
            String originalFilename,
            String contentType,
            String altText,
            Integer uploaderUserId
    ) {
        if (rawBytes == null || rawBytes.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image bytes are required.");
        }
        return processAndStoreBytes(rawBytes, originalFilename, contentType, altText, uploaderUserId);
    }

    private MediaAssetResponseDto processAndStoreBytes(
            byte[] rawBytes,
            String originalFilename,
            String contentType,
            String altText,
            Integer uploaderUserId
    ) {
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG, and WebP images are supported.");
        }

        ImmutableImage decoded;
        try {
            decoded = ImmutableImage.loader().fromBytes(rawBytes);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded file is not a valid image.");
        }

        long pixelCount = (long) decoded.width * decoded.height;
        if (pixelCount <= 0 || pixelCount > MAX_SOURCE_PIXELS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image dimensions exceed allowed limit.");
        }

        ImmutableImage fullImage = resizeWithinBounds(decoded, maxDimension);
        ImmutableImage thumbImage = resizeWithinBounds(fullImage, thumbDimension);

        byte[] fullWebpBytes;
        byte[] thumbWebpBytes;
        try {
            fullWebpBytes = fullImage.bytes(WebpWriter.DEFAULT.withQ(webpQuality));
            thumbWebpBytes = thumbImage.bytes(WebpWriter.DEFAULT.withQ(Math.max(70, webpQuality - 4)));
        } catch (IOException ex) {
            log.error("Failed converting uploaded image to WebP", ex);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to process image.");
        }

        YearMonth ym = YearMonth.now();
        String folder = String.format("%d/%02d", ym.getYear(), ym.getMonthValue());
        String baseName = UUID.randomUUID().toString();
        String fullKey = folder + "/" + baseName + ".webp";
        String thumbKey = folder + "/" + baseName + "-thumb.webp";

        Path fullPath = resolveSafePath(fullKey);
        Path thumbPath = resolveSafePath(thumbKey);

        try {
            Files.createDirectories(fullPath.getParent());
            Files.write(fullPath, fullWebpBytes);
            Files.write(thumbPath, thumbWebpBytes);

            MediaAsset asset = new MediaAsset();
            asset.setStorageKey(fullKey);
            asset.setThumbStorageKey(thumbKey);
            asset.setOriginalFilename(sanitizeFilename(originalFilename));
            asset.setMimeType("image/webp");
            asset.setWidth(fullImage.width);
            asset.setHeight(fullImage.height);
            asset.setThumbWidth(thumbImage.width);
            asset.setThumbHeight(thumbImage.height);
            asset.setSizeBytes(fullWebpBytes.length);
            asset.setThumbSizeBytes(thumbWebpBytes.length);
            asset.setAltText(altText != null && !altText.isBlank() ? altText.trim() : null);
            asset.setCreatedByUserId(uploaderUserId);

            return MediaAssetResponseDto.from(mediaAssetRepository.save(asset), publicUrlPrefix);
        } catch (Exception ex) {
            deleteQuietly(fullPath);
            deleteQuietly(thumbPath);
            throw ex instanceof ResponseStatusException rse
                    ? rse
                    : new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store processed media.");
        }
    }

    @Transactional
    public void deleteAsset(Long id) {
        MediaAsset asset = getAssetEntity(id);
        if (mediaAssetRepository.countReferences(id) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Media asset is currently referenced by a project, team member, or partner brand."
            );
        }
        mediaAssetRepository.delete(asset);
        mediaAssetRepository.flush();
        deleteQuietly(resolveSafePath(asset.getStorageKey()));
        deleteQuietly(resolveSafePath(asset.getThumbStorageKey()));
    }

    private ImmutableImage resizeWithinBounds(ImmutableImage source, int maxSide) {
        if (source.width <= maxSide && source.height <= maxSide) {
            return source;
        }
        return source.bound(maxSide, maxSide);
    }

    private Path resolveSafePath(String storageKey) {
        Path resolved = uploadRoot.resolve(storageKey).normalize();
        if (!resolved.startsWith(uploadRoot)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid media storage path.");
        }
        return resolved;
    }

    private String sanitizeFilename(String rawFilename) {
        if (rawFilename == null || rawFilename.isBlank()) {
            return "upload.webp";
        }
        String fileNameOnly = Paths.get(rawFilename).getFileName().toString().trim();
        return fileNameOnly.length() > 255 ? fileNameOnly.substring(0, 255) : fileNameOnly;
    }

    private void deleteQuietly(Path path) {
        try {
            Files.deleteIfExists(path);
        } catch (IOException ex) {
            log.warn("Could not delete media file {}: {}", path, ex.getMessage());
        }
    }
}
