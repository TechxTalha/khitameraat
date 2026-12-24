-- ======================================
--  Flyway Migration: V6__team_member_linkedin.sql
--  Description: Adds optional linkedin_url column on team_member for any role.
-- ======================================

ALTER TABLE `team_member`
    ADD COLUMN `linkedin_url` VARCHAR(500) NULL;
