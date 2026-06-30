CREATE TABLE IF NOT EXISTS image_generation (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  visitor_id VARCHAR(64) NOT NULL,
  model_key VARCHAR(64) NOT NULL,
  provider VARCHAR(64) NOT NULL,
  prompt CLOB NOT NULL,
  size VARCHAR(32) NOT NULL,
  reference_urls CLOB NULL,
  image_url CLOB NULL,
  template_id BIGINT NULL,
  case_id BIGINT NULL,
  status VARCHAR(32) NOT NULL,
  error_message CLOB NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prompt_template (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  source_name VARCHAR(128) NOT NULL,
  source_url CLOB NULL,
  license_text VARCHAR(128) NULL,
  category VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  description CLOB NULL,
  form_fields CLOB NOT NULL,
  prompt_tpl CLOB NOT NULL,
  pitfalls CLOB NULL,
  sort_order INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prompt_case (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  source_name VARCHAR(128) NOT NULL,
  source_url CLOB NULL,
  license_text VARCHAR(128) NULL,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  tags CLOB NULL,
  prompt_text CLOB NOT NULL,
  image_url CLOB NULL,
  template_id BIGINT NULL,
  featured TINYINT NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
