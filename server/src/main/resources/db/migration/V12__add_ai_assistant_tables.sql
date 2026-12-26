-- ======================================
--  Flyway Migration: V12__add_ai_assistant_tables.sql
--  Description: Adds AI Assistant training settings, chat sessions, and chat transcripts.
-- ======================================

CREATE TABLE IF NOT EXISTS `ai_assistant_settings` (
    `id` BIGINT NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT TRUE,
    `assistant_name` VARCHAR(80) NOT NULL,
    `welcome_message` VARCHAR(600) NOT NULL,
    `system_instructions` TEXT NOT NULL,
    `training_data` LONGTEXT NOT NULL,
    `starter_prompts_json` VARCHAR(1500) NOT NULL,
    `model_name` VARCHAR(80) NOT NULL,
    `temperature` DOUBLE NOT NULL DEFAULT 0.3,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `ai_chat_session` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `session_uuid` VARCHAR(64) NOT NULL,
    `visitor_hash` VARCHAR(64) NOT NULL,
    `last_page_path` VARCHAR(255),
    `summary` VARCHAR(500),
    `last_intent` VARCHAR(60),
    `message_count` INT NOT NULL DEFAULT 0,
    `lead_id` BIGINT,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uq_ai_chat_session_uuid` UNIQUE (`session_uuid`),
    INDEX `idx_ai_chat_session_updated` (`updated_at`),
    INDEX `idx_ai_chat_session_lead` (`lead_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `ai_chat_message` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `session_id` BIGINT NOT NULL,
    `role` VARCHAR(20) NOT NULL,
    `content` TEXT NOT NULL,
    `actions_json` TEXT,
    `prompts_json` VARCHAR(1200),
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_ai_chat_message_session` FOREIGN KEY (`session_id`) REFERENCES `ai_chat_session` (`id`) ON DELETE CASCADE,
    INDEX `idx_ai_chat_message_session_created` (`session_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `ai_assistant_settings` (
    `id`,
    `enabled`,
    `assistant_name`,
    `welcome_message`,
    `system_instructions`,
    `training_data`,
    `starter_prompts_json`,
    `model_name`,
    `temperature`
) VALUES (
    1,
    TRUE,
    'KHI Engineering Advisor',
    'Assalam-o-Alaikum! I am KHI Tameraat''s Civil Engineering & Architecture Assistant. Ask me about grey structure, turnkey construction, renovation, or 3D design across Punjab — in English or Roman Urdu.',
    'You represent KHI Tameraat (PVT) LTD, an architecture, structural engineering, and turnkey construction firm headquartered in Satellite Town, Rawalpindi and serving clients across Punjab (plus Islamabad). Respond politely, clearly, and practically in the same language the visitor uses (English or Roman Urdu). Always gather helpful project context (plot size, city in Punjab/Islamabad, and service scope such as Home Build, Grey Structure, Commercial, or Renovation) when advising. If the visitor asks to speak to a human, real engineer, support, or WhatsApp, include WHATSAPP_SUPPORT and/or CALL_SUPPORT or CALLBACK_FORM dynamic actions. If they ask about costs or rates, explain that exact pricing depends on plot drawings, soil/structural requirements, and itemized BOQ specifications without quoting any price numbers, and offer the CALLBACK_FORM and WHATSAPP_SUPPORT options.',
    '=== COMPANY PROFILE ===
Name: KHI Tameraat (PVT) LTD
Established: 2010
Head Office: Office # 431, Block D, Satellite Town, Rawalpindi, Punjab, Pakistan
Working Hours: Monday - Saturday, 9:00 AM - 6:00 PM PKT (Sunday by appointment for site visits)
Direct Phone & WhatsApp: +92 312 1955286 (Primary Desk) | +92 311 1144888 (Project Support)
Email (formal tenders, collaborations, documents): info@khitameraat.com
Service Coverage: All across Punjab (Rawalpindi, Lahore, Faisalabad, Multan, Sargodha, Sialkot, Gujranwala, Bahawalpur, Chakwal, Jhelum, Attock, Narowal, and 230+ towns) plus Islamabad.

=== CORE SERVICES ===
1. Residential & Commercial Construction (Grey Structure & Full Turnkey):
   - 5 Marla, 7 Marla, 10 Marla, 1 Kanal, 2+ Kanal residences, farmhouses, educational campuses, and multi-storey commercial plazas.
   - Structural quality: Verified 60-grade deformed steel reinforcement, lab-tested concrete pours, Class-A kiln brick masonry, damp-proofing & basement waterproofing, concealed PPRC plumbing, and organized MEP risers.
   - Daily supervision by qualified resident civil engineers on site.
2. Renovation & Remodeling:
   - Elevation transformations, structural extensions/modifications, interior joinery, flooring, lighting, kitchen/bath remodeling, and concealed MEP upgrades.
3. Architectural, Structural & 3D Design + Approvals:
   - Architectural floor plans, photorealistic 3D exterior/interior visualizations, structural drawings, itemized BOQ costing schedules, and municipal authority submission sets for CDA, RDA, DHA, Bahria Town, and TMA.',
    '["How do you handle Grey Structure vs Turnkey builds?","10 Marla ghar banana hai Rawalpindi mein","Show me completed residential projects","I want to talk to a real engineer on WhatsApp"]',
    'gpt-4o-mini',
    0.3
);
