-- Master Intech Solutions Admin & Blog CMS schema.
-- Run this once against your MySQL database.

CREATE TABLE IF NOT EXISTS `admins` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `blogs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `slug` VARCHAR(180) NOT NULL,
  `excerpt` VARCHAR(600) NOT NULL DEFAULT '',
  `content` LONGTEXT NOT NULL,
  `featured_image` VARCHAR(500) DEFAULT NULL,
  `featured_image_alt` VARCHAR(255) DEFAULT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Tech & AI',
  `tags` LONGTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (`tags` IS NULL OR json_valid(`tags`)),
  `meta_title` VARCHAR(180) DEFAULT NULL,
  `meta_description` VARCHAR(320) DEFAULT NULL,
  `focus_keyword` VARCHAR(180) DEFAULT NULL,
  `schema_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `schema_mode` VARCHAR(10) NOT NULL DEFAULT 'auto',
  `schema_custom_json` JSON NULL,
  `status` ENUM('draft','published') NOT NULL DEFAULT 'draft',
  `author_id` BIGINT UNSIGNED DEFAULT NULL,
  `author_name` VARCHAR(120) NOT NULL DEFAULT 'Master Intech Solutions',
  `published_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blogs_slug` (`slug`),
  KEY `idx_blogs_public` (`status`, `published_at`),
  KEY `idx_blogs_category` (`category`, `status`),
  KEY `idx_blogs_updated` (`updated_at`),
  CONSTRAINT `fk_blogs_author` FOREIGN KEY (`author_id`) REFERENCES `admins` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
