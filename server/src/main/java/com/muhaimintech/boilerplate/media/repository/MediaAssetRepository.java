package com.muhaimintech.boilerplate.media.repository;

import com.muhaimintech.boilerplate.media.model.MediaAsset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface MediaAssetRepository extends JpaRepository<MediaAsset, Long> {

    @Query(value = """
            SELECT (
                (SELECT COUNT(*) FROM project WHERE cover_media_id = :mediaId) +
                (SELECT COUNT(*) FROM project_image WHERE media_id = :mediaId) +
                (SELECT COUNT(*) FROM team_member WHERE photo_media_id = :mediaId)
            )
            """, nativeQuery = true)
    long countReferences(@Param("mediaId") Long mediaId);
}
