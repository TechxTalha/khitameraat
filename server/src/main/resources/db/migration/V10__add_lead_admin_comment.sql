-- ======================================
--  Flyway Migration: V10__add_lead_admin_comment.sql
--  Description: Stores admin verification/response notes on leads and converts archived consultations to VERIFIED.
-- ======================================

ALTER TABLE `lead_inquiry`
    ADD COLUMN `admin_comment` VARCHAR(4000) NULL;

UPDATE `lead_inquiry`
SET `status` = 'VERIFIED'
WHERE `channel` = 'CONSULTATION_POPUP'
  AND `status` = 'ARCHIVED';
