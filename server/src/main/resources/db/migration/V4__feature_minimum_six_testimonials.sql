-- ======================================
--  Flyway Migration: V4__feature_minimum_six_testimonials.sql
--  Description: Promotes initial seeded published testimonials to featured so the homepage ledger receives at least 6 sequenced entries.
-- ======================================

UPDATE `testimonial`
SET `featured` = TRUE
WHERE `published` = TRUE
  AND `featured` = FALSE
  AND `client_name` IN ('Mr Jasim', 'Mr Khalid Mehmood', 'Mr Affak');
