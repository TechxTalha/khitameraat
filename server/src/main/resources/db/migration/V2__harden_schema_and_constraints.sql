-- ======================================
--  Flyway Migration: V2__harden_schema_and_constraints.sql
--  Description: Adds uniqueness, NOT NULL alignment, foreign keys, and core RBAC permission seeds
-- ======================================

-- Remove any orphaned join rows before applying foreign keys
DELETE FROM `users_roles`
WHERE `user_id` NOT IN (SELECT `id` FROM `user`)
   OR `role_id` NOT IN (SELECT `id` FROM `role`);

DELETE FROM `roles_permissions`
WHERE `role_id` NOT IN (SELECT `id` FROM `role`)
   OR `permission_id` NOT IN (SELECT `id` FROM `permission`);

DELETE FROM `user_access_profile`
WHERE `user_id` NOT IN (SELECT `id` FROM `user`)
   OR `access_profile_id` NOT IN (SELECT `id` FROM `access_profile`);

-- Align non-null user columns and unique constraints
UPDATE `user` SET `email` = CONCAT(`username`, '@local.invalid') WHERE `email` IS NULL OR `email` = '';
UPDATE `user` SET `user_type` = 'REGULAR' WHERE `user_type` IS NULL OR `user_type` = '';

ALTER TABLE `user` MODIFY COLUMN `email` VARCHAR(255) NOT NULL;
ALTER TABLE `user` MODIFY COLUMN `user_type` VARCHAR(50) NOT NULL;
ALTER TABLE `user` MODIFY COLUMN `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE `user` ADD CONSTRAINT `uq_user_email` UNIQUE (`email`);

ALTER TABLE `permission` ADD CONSTRAINT `uq_permission_name` UNIQUE (`name`);

-- Foreign key constraints on join tables
ALTER TABLE `users_roles`
    ADD CONSTRAINT `fk_users_roles_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE;
ALTER TABLE `users_roles`
    ADD CONSTRAINT `fk_users_roles_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`) ON DELETE CASCADE;

ALTER TABLE `roles_permissions`
    ADD CONSTRAINT `fk_roles_permissions_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`) ON DELETE CASCADE;
ALTER TABLE `roles_permissions`
    ADD CONSTRAINT `fk_roles_permissions_permission` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`) ON DELETE CASCADE;

ALTER TABLE `user_access_profile`
    ADD CONSTRAINT `fk_user_access_profile_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE;
ALTER TABLE `user_access_profile`
    ADD CONSTRAINT `fk_user_access_profile_ap` FOREIGN KEY (`access_profile_id`) REFERENCES `access_profile` (`id`) ON DELETE CASCADE;

-- Seed core RBAC management permissions idempotently
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'USER_READ', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'USER_READ');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'USER_CREATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'USER_CREATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'USER_UPDATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'USER_UPDATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'USER_DELETE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'USER_DELETE');

INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ROLE_READ', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ROLE_READ');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ROLE_CREATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ROLE_CREATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ROLE_UPDATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ROLE_UPDATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ROLE_DELETE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ROLE_DELETE');

INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'PERMISSION_READ', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'PERMISSION_READ');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'PERMISSION_CREATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'PERMISSION_CREATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'PERMISSION_UPDATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'PERMISSION_UPDATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'PERMISSION_DELETE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'PERMISSION_DELETE');

INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ACCESS_PROFILE_READ', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ACCESS_PROFILE_READ');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ACCESS_PROFILE_CREATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ACCESS_PROFILE_CREATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ACCESS_PROFILE_UPDATE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ACCESS_PROFILE_UPDATE');
INSERT INTO `permission` (`name`, `permission_type`)
SELECT 'ACCESS_PROFILE_DELETE', 'RBAC' WHERE NOT EXISTS (SELECT 1 FROM `permission` WHERE `name` = 'ACCESS_PROFILE_DELETE');
