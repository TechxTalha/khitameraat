-- ======================================
--  Flyway Migration: V9__add_lead_channel.sql
--  Description: Distinguishes Home Free Consultation popup requests from Contact Page email inquiries.
-- ======================================

ALTER TABLE `lead_inquiry`
    ADD COLUMN `channel` VARCHAR(32) NOT NULL DEFAULT 'CONTACT_EMAIL';

UPDATE `lead_inquiry`
SET `channel` = 'CONSULTATION_POPUP'
WHERE `email` IS NULL AND `phone` IS NOT NULL;

CREATE INDEX `idx_lead_channel_status` ON `lead_inquiry` (`channel`, `status`);
