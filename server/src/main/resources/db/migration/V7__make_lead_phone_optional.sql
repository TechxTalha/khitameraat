-- ======================================
--  Flyway Migration: V7__make_lead_phone_optional.sql
--  Description: Makes phone optional on lead_inquiry to support email-only inquiries on the Contact form.
-- ======================================

ALTER TABLE `lead_inquiry`
    MODIFY COLUMN `phone` VARCHAR(50) NULL;

