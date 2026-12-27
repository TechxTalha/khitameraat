-- ======================================
--  Flyway Migration: V13__add_partner_brands.sql
--  Description: Adds partner_brand table for collaborator/client brand logos marquee and BRAND_MANAGE permission.
-- ======================================

CREATE TABLE IF NOT EXISTS `partner_brand` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `website_url` VARCHAR(500),
    `logo_media_id` BIGINT NOT NULL,
    `display_order` INT NOT NULL DEFAULT 0,
    `published` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_partner_brand_logo` FOREIGN KEY (`logo_media_id`) REFERENCES `media_asset` (`id`),
    INDEX `idx_partner_brand_pub_order` (`published`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'BRAND_MANAGE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'BRAND_MANAGE');
