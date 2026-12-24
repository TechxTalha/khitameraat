-- ======================================
--  Flyway Migration: V5__team_role_groups.sql
--  Description: Adds dynamic team_role_group table for admin-managed team roles/departments beyond fixed Leadership, and moves Director Marketing out of Management.
-- ======================================

CREATE TABLE IF NOT EXISTS `team_role_group` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL,
    `label` VARCHAR(100) NOT NULL,
    `display_order` INT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    CONSTRAINT `uq_team_role_group_code` UNIQUE (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `team_role_group` (`code`, `label`, `display_order`)
SELECT 'LEADERSHIP', 'Leadership', 1
WHERE NOT EXISTS (SELECT 1 FROM `team_role_group` WHERE `code` = 'LEADERSHIP');

INSERT INTO `team_role_group` (`code`, `label`, `display_order`)
SELECT 'MANAGEMENT', 'Management', 2
WHERE NOT EXISTS (SELECT 1 FROM `team_role_group` WHERE `code` = 'MANAGEMENT');

INSERT INTO `team_role_group` (`code`, `label`, `display_order`)
SELECT 'ENGINEERING', 'Engineering', 3
WHERE NOT EXISTS (SELECT 1 FROM `team_role_group` WHERE `code` = 'ENGINEERING');

INSERT INTO `team_role_group` (`code`, `label`, `display_order`)
SELECT 'MARKETING', 'Marketing', 4
WHERE NOT EXISTS (SELECT 1 FROM `team_role_group` WHERE `code` = 'MARKETING');

INSERT INTO `team_role_group` (`code`, `label`, `display_order`)
SELECT 'DESIGN', 'Architectural Design', 5
WHERE NOT EXISTS (SELECT 1 FROM `team_role_group` WHERE `code` = 'DESIGN');

UPDATE `team_member`
SET `department` = 'MARKETING'
WHERE `department` = 'MANAGEMENT'
  AND LOWER(`role_title`) LIKE '%marketing%';
