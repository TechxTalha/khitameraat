-- ======================================
--  Flyway Migration: V3__khitameraat_domain_tables.sql
--  Description: Adds MediaAsset, Project, ProjectImage, TeamMember, Testimonial, LeadInquiry tables and domain permissions
-- ======================================

CREATE TABLE IF NOT EXISTS `media_asset` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `storage_key` VARCHAR(255) NOT NULL,
    `thumb_storage_key` VARCHAR(255) NOT NULL,
    `original_filename` VARCHAR(255) NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `width` INT NOT NULL,
    `height` INT NOT NULL,
    `thumb_width` INT NOT NULL,
    `thumb_height` INT NOT NULL,
    `size_bytes` BIGINT NOT NULL,
    `thumb_size_bytes` BIGINT NOT NULL,
    `alt_text` VARCHAR(255),
    `created_by_user_id` INT,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uq_media_asset_storage_key` UNIQUE (`storage_key`),
    CONSTRAINT `fk_media_asset_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `project` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `status` VARCHAR(50) NOT NULL,
    `location` VARCHAR(255) NOT NULL,
    `area_label` VARCHAR(100),
    `completion_year` INT,
    `summary` VARCHAR(500) NOT NULL,
    `description` VARCHAR(4000),
    `cover_media_id` BIGINT,
    `featured` BOOLEAN NOT NULL DEFAULT FALSE,
    `published` BOOLEAN NOT NULL DEFAULT FALSE,
    `display_order` INT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uq_project_slug` UNIQUE (`slug`),
    CONSTRAINT `fk_project_cover_media` FOREIGN KEY (`cover_media_id`) REFERENCES `media_asset` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `project_image` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `project_id` BIGINT NOT NULL,
    `media_id` BIGINT NOT NULL,
    `caption` VARCHAR(255),
    `display_order` INT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    CONSTRAINT `uq_project_image_pair` UNIQUE (`project_id`, `media_id`),
    CONSTRAINT `fk_project_image_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_project_image_media` FOREIGN KEY (`media_id`) REFERENCES `media_asset` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `team_member` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `role_title` VARCHAR(255) NOT NULL,
    `department` VARCHAR(50) NOT NULL,
    `bio` VARCHAR(2000),
    `photo_media_id` BIGINT,
    `display_order` INT NOT NULL DEFAULT 0,
    `published` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_team_member_photo` FOREIGN KEY (`photo_media_id`) REFERENCES `media_asset` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `testimonial` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `client_name` VARCHAR(255) NOT NULL,
    `project_label` VARCHAR(255),
    `rating` INT NOT NULL,
    `quote` VARCHAR(2000) NOT NULL,
    `review_date` VARCHAR(50),
    `featured` BOOLEAN NOT NULL DEFAULT FALSE,
    `published` BOOLEAN NOT NULL DEFAULT TRUE,
    `display_order` INT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `lead_inquiry` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `service_type` VARCHAR(100),
    `location` VARCHAR(255),
    `message` VARCHAR(4000) NOT NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'NEW',
    `source_ip` VARCHAR(64),
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Phase 2 domain RBAC permissions
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'MEDIA_UPLOAD', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'MEDIA_UPLOAD');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'MEDIA_DELETE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'MEDIA_DELETE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'PROJECT_MANAGE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'PROJECT_MANAGE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'TEAM_MANAGE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'TEAM_MANAGE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'TESTIMONIAL_MANAGE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'TESTIMONIAL_MANAGE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'LEAD_READ', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'LEAD_READ');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'LEAD_MANAGE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'LEAD_MANAGE');
