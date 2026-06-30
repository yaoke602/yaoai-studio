CREATE TABLE IF NOT EXISTS image_generation (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  visitor_id VARCHAR(64) NOT NULL,
  model_key VARCHAR(64) NOT NULL,
  provider VARCHAR(64) NOT NULL,
  prompt TEXT NOT NULL,
  size VARCHAR(32) NOT NULL,
  reference_urls JSON NULL,
  image_url TEXT NULL,
  template_id BIGINT NULL,
  case_id BIGINT NULL,
  status VARCHAR(32) NOT NULL,
  error_message TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS prompt_template (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  source_name VARCHAR(128) NOT NULL,
  source_url TEXT NULL,
  license_text VARCHAR(128) NULL,
  category VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  description TEXT NULL,
  form_fields JSON NOT NULL,
  prompt_tpl TEXT NOT NULL,
  pitfalls TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS prompt_case (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  source_name VARCHAR(128) NOT NULL,
  source_url TEXT NULL,
  license_text VARCHAR(128) NULL,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  tags JSON NULL,
  prompt_text TEXT NOT NULL,
  image_url TEXT NULL,
  template_id BIGINT NULL,
  featured TINYINT NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
