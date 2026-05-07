-- VogueVision Pro Database Schema

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    color VARCHAR(100),
    style VARCHAR(100),
    material VARCHAR(100),
    price NUMERIC(10, 2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trend_scores (
    id SERIAL PRIMARY KEY,
    product_id INT REFERENCES products(id),
    week_label VARCHAR(10) NOT NULL,
    trend_score INT CHECK (trend_score BETWEEN 0 AND 100),
    viral_probability INT CHECK (viral_probability BETWEEN 0 AND 100),
    sustainability_score INT CHECK (sustainability_score BETWEEN 0 AND 100),
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,
    product_id INT REFERENCES products(id),
    region VARCHAR(100) NOT NULL,
    stock_qty INT NOT NULL DEFAULT 0,
    demand_score INT CHECK (demand_score BETWEEN 0 AND 100),
    days_of_supply INT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scan_logs (
    id SERIAL PRIMARY KEY,
    image_hash VARCHAR(64),
    category VARCHAR(100),
    color VARCHAR(100),
    style VARCHAR(100),
    material VARCHAR(100),
    trend_score INT,
    viral_probability INT,
    sustainability_score INT,
    recommendation TEXT,
    scanned_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_logs (
    id SERIAL PRIMARY KEY,
    session_id UUID DEFAULT gen_random_uuid(),
    role VARCHAR(20) CHECK (role IN ('user', 'assistant')),
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed sample data
INSERT INTO products (sku, name, category, color, style, material, price) VALUES
('VV-001', 'Neon Green Crop Top', 'Crop Top', 'Neon Green', 'Y2K', 'Synthetic Blend', 1299.00),
('VV-002', 'Oversized Cloud Hoodie', 'Hoodie', 'Cobalt Blue', 'Streetwear', 'Cotton', 2499.00),
('VV-003', 'Pastel Blazer Set', 'Blazer', 'Pastel Pink', 'Minimalist', 'Linen', 3999.00),
('VV-004', 'Cargo Khaki Pants', 'Pants', 'Khaki', 'Streetwear', 'Cotton', 1899.00)
ON CONFLICT (sku) DO NOTHING;
