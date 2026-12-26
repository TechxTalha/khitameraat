-- ======================================
--  Flyway Migration: V8__make_lead_email_message_optional.sql
--  Description: Makes email and message optional on lead_inquiry to support quick Free Consultation callback requests.
-- ======================================

ALTER TABLE `lead_inquiry` MODIFY COLUMN `email` VARCHAR(255) NULL;
ALTER TABLE `lead_inquiry` MODIFY COLUMN `message` VARCHAR(4000) NULL;
