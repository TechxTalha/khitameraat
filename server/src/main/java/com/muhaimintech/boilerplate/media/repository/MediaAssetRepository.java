package com.muhaimintech.boilerplate.media.repository;

import com.muhaimintech.boilerplate.media.model.MediaAsset;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface MediaAssetRepository extends JpaRepository<MediaAsset, Long> {

    @Query(value = """
            SELECT (
                (SELECT COUNT(*) FROM project WHERE cover_media_id = :mediaId) +
                (SELECT COUNT(*) FROM project_image WHERE media_id = :mediaId) +
                (SELECT COUNT(*) FROM team_member WHERE photo_media_id = :mediaId) +
                (SELECT COUNT(*) FROM partner_brand WHERE logo_media_id = :mediaId)
            )
            """, nativeQuery = true)
    long countReferences(@Param("mediaId") Long mediaId);

    @Query(value = """
            SELECT m_id, COUNT(*) AS cnt FROM (
                SELECT cover_media_id AS m_id FROM project WHERE cover_media_id IN (:mediaIds)
                UNION ALL
                SELECT media_id AS m_id FROM project_image WHERE media_id IN (:mediaIds)
                UNION ALL
                SELECT photo_media_id AS m_id FROM team_member WHERE photo_media_id IN (:mediaIds)
                UNION ALL
                SELECT logo_media_id AS m_id FROM partner_brand WHERE logo_media_id IN (:mediaIds)
            ) refs
            GROUP BY m_id
            """, nativeQuery = true)
    List<Object[]> countReferencesBatch(@Param("mediaIds") Collection<Long> mediaIds);

    @Query(value = """
            SELECT * FROM media_asset m
            WHERE NOT EXISTS (SELECT 1 FROM project p WHERE p.cover_media_id = m.id)
              AND NOT EXISTS (SELECT 1 FROM project_image pi WHERE pi.media_id = m.id)
              AND NOT EXISTS (SELECT 1 FROM team_member tm WHERE tm.photo_media_id = m.id)
              AND NOT EXISTS (SELECT 1 FROM partner_brand pb WHERE pb.logo_media_id = m.id)
            ORDER BY m.created_at DESC, m.id DESC
            """,
            countQuery = """
            SELECT COUNT(*) FROM media_asset m
            WHERE NOT EXISTS (SELECT 1 FROM project p WHERE p.cover_media_id = m.id)
              AND NOT EXISTS (SELECT 1 FROM project_image pi WHERE pi.media_id = m.id)
              AND NOT EXISTS (SELECT 1 FROM team_member tm WHERE tm.photo_media_id = m.id)
              AND NOT EXISTS (SELECT 1 FROM partner_brand pb WHERE pb.logo_media_id = m.id)
            """,
            nativeQuery = true)
    Page<MediaAsset> findUnusedAssets(Pageable pageable);

    @Query("SELECT COALESCE(SUM(m.sizeBytes + m.thumbSizeBytes), 0) FROM MediaAsset m")
    long sumTotalStorageBytes();
}
