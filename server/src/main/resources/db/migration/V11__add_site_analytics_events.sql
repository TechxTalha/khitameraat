-- ======================================
--  Flyway Migration: V11__add_site_analytics_events.sql
--  Description: Stores anonymous first-party page view and engagement events (WhatsApp clicks, calls, popup funnel).
-- ======================================

CREATE TABLE IF NOT EXISTS `site_event` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_type` VARCHAR(40) NOT NULL,
    `path` VARCHAR(255) NOT NULL,
    `target_label` VARCHAR(160),
    `referrer_host` VARCHAR(120),
    `utm_source` VARCHAR(80),
    `device_type` VARCHAR(20) NOT NULL,
    `visitor_hash` VARCHAR(64) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_site_event_created_type` (`created_at`, `event_type`),
    INDEX `idx_site_event_type_path` (`event_type`, `path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
