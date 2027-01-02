import dotenv from 'dotenv';
dotenv.config();
import pg from 'pg';
import crypto from 'crypto';

const { Pool } = pg;

// Connection config: Neon DB or local postgres
const connectionString = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL;

export const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: connectionString.includes('neon.tech') ? { rejectUnauthorized: true } : undefined,
      idleTimeoutMillis: 30000,
    })
  : null;

if (pool) {
  pool.on('error', (err) => {
    console.warn('[DB Pool] Idle client error (handled):', err?.message || err);
  });
}

export async function initDatabase() {
  if (!pool) {
    console.log('[DB] No NEON_DATABASE_URL configured. Running with in-memory resilient storage.');
    return false;
  }

  try {
    const client = await pool.connect();
    console.log('[DB] Connected to PostgreSQL (Neon). Verifying 4 schemas...');

    await client.query(`
      CREATE SCHEMA IF NOT EXISTS auth_schema;
      CREATE SCHEMA IF NOT EXISTS catalog_schema;
      CREATE SCHEMA IF NOT EXISTS order_schema;
      CREATE SCHEMA IF NOT EXISTS notif_schema;

      CREATE TABLE IF NOT EXISTS auth_schema.users (
        user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name VARCHAR(120) NOT NULL,
        age INT,
        email VARCHAR(150) UNIQUE,
        mobile_number VARCHAR(15) UNIQUE,
        password_hash TEXT,
        is_email_verified BOOLEAN DEFAULT FALSE,
        is_mobile_verified BOOLEAN DEFAULT FALSE,
        is_banned BOOLEAN DEFAULT FALSE,
        role VARCHAR(25) NOT NULL DEFAULT 'ROLE_USER',
        account_status VARCHAR(25) DEFAULT 'ACTIVE',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        deleted_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS auth_schema.admin_profiles (
        admin_profile_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE NOT NULL REFERENCES auth_schema.users(user_id) ON DELETE CASCADE,
        unique_admin_id VARCHAR(30) UNIQUE,
        company_email VARCHAR(150) UNIQUE NOT NULL,
        residential_address TEXT NOT NULL,
        gov_id_type VARCHAR(30) NOT NULL,
        gov_id_encrypted TEXT NOT NULL,
        pan_number_encrypted TEXT NOT NULL,
        otp_verified BOOLEAN DEFAULT FALSE,
        approval_status VARCHAR(20) DEFAULT 'PENDING',
        approved_by UUID,
        approved_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS auth_schema.admin_audit_logs (
        audit_id BIGSERIAL PRIMARY KEY,
        admin_user_id UUID,
        action VARCHAR(100) NOT NULL,
        target_entity VARCHAR(50) NOT NULL,
        target_id VARCHAR(100) NOT NULL,
        ip_address VARCHAR(45),
        payload_diff JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS auth_schema.user_addresses (
        address_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        mobile VARCHAR(15),
        recipient_name VARCHAR(120) NOT NULL,
        phone VARCHAR(15) NOT NULL,
        street_line1 TEXT NOT NULL,
        street_line2 TEXT,
        city VARCHAR(100) NOT NULL,
        state VARCHAR(100) DEFAULT 'Karnataka',
        pincode VARCHAR(10) NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        is_default BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS catalog_schema.categories (
        category_id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        slug VARCHAR(120) UNIQUE NOT NULL,
        hsn_code VARCHAR(20),
        is_active BOOLEAN DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS catalog_schema.products (
        product_id VARCHAR(64) PRIMARY KEY,
        category_id INT,
        category_name VARCHAR(100) NOT NULL,
        title VARCHAR(200) NOT NULL,
        slug VARCHAR(220) UNIQUE NOT NULL,
        design_style VARCHAR(100) NOT NULL,
        hsn_code VARCHAR(20),
        imgs JSONB DEFAULT '[]'::jsonb,
        rating_avg DECIMAL(3, 1) DEFAULT 4.5,
        review_count INT DEFAULT 0,
        view_count BIGINT DEFAULT 0,
        total_units_sold BIGINT DEFAULT 0,
        is_coupon_applicable BOOLEAN DEFAULT TRUE,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS catalog_schema.product_variants (
        variant_id VARCHAR(64) PRIMARY KEY,
        product_id VARCHAR(64) NOT NULL REFERENCES catalog_schema.products(product_id) ON DELETE CASCADE,
        sku VARCHAR(64) UNIQUE NOT NULL,
        color_name VARCHAR(50) NOT NULL,
        color_hex VARCHAR(7) NOT NULL,
        photo_url TEXT,
        mrp_price DECIMAL(10, 2) NOT NULL,
        discount_percent DECIMAL(5, 2) NOT NULL DEFAULT 0,
        sale_price DECIMAL(10, 2) NOT NULL,
        stock_quantity INT NOT NULL DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS order_schema.coupons (
        coupon_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(30) UNIQUE NOT NULL,
        discount_type VARCHAR(15) NOT NULL,
        discount_value DECIMAL(10, 2) NOT NULL,
        min_order_amount DECIMAL(10, 2) DEFAULT 0,
        max_discount_cap DECIMAL(10, 2) DEFAULT 1000000,
        is_active BOOLEAN DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS order_schema.orders (
        order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_number VARCHAR(30) UNIQUE NOT NULL,
        invoice_number VARCHAR(30) UNIQUE NOT NULL,
        user_id UUID,
        user_mobile VARCHAR(15),
        shipping_address_snapshot JSONB NOT NULL,
        subtotal_amount DECIMAL(10, 2) NOT NULL,
        discount_amount DECIMAL(10, 2) DEFAULT 0.00,
        final_amount DECIMAL(10, 2) NOT NULL,
        payment_method VARCHAR(30) NOT NULL,
        payment_status VARCHAR(25) DEFAULT 'PAID',
        order_status INT DEFAULT 0,
        coupon_code VARCHAR(30),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS order_schema.order_items (
        order_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES order_schema.orders(order_id) ON DELETE CASCADE,
        product_title VARCHAR(200) NOT NULL,
        category_name VARCHAR(100),
        color_name VARCHAR(50),
        sku VARCHAR(64) NOT NULL,
        hsn_code VARCHAR(20),
        unit_price DECIMAL(10, 2) NOT NULL,
        quantity INT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS public.product_reviews (
        review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id VARCHAR(64) NOT NULL,
        product_title VARCHAR(200),
        user_name VARCHAR(120) NOT NULL,
        user_mobile VARCHAR(20) NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        headline VARCHAR(200),
        comment TEXT NOT NULL,
        photos JSONB DEFAULT '[]'::jsonb,
        is_verified_purchase BOOLEAN DEFAULT TRUE,
        helpful_votes INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cancel_info JSONB DEFAULT NULL;
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS return_info JSONB DEFAULT NULL;
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS aura_points_redeemed INT DEFAULT 0;
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ DEFAULT NULL;
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ DEFAULT NULL;
      ALTER TABLE order_schema.orders ADD COLUMN IF NOT EXISTS cancel_info JSONB DEFAULT NULL;
      ALTER TABLE order_schema.orders ADD COLUMN IF NOT EXISTS return_info JSONB DEFAULT NULL;
      ALTER TABLE order_schema.orders ADD COLUMN IF NOT EXISTS aura_points_redeemed INT DEFAULT 0;
      ALTER TABLE order_schema.orders ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ DEFAULT NULL;
      ALTER TABLE order_schema.orders ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ DEFAULT NULL;

      ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS product_id VARCHAR(64);
      ALTER TABLE order_schema.order_items ADD COLUMN IF NOT EXISTS product_id VARCHAR(64);
      ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS selected_size VARCHAR(40);
      ALTER TABLE order_schema.order_items ADD COLUMN IF NOT EXISTS selected_size VARCHAR(40);

      -- Password, Gender & Age authentication support
      ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash TEXT;
      ALTER TABLE auth_schema.users ADD COLUMN IF NOT EXISTS password_hash TEXT;
      ALTER TABLE public.users ADD COLUMN IF NOT EXISTS gender VARCHAR(32);
      ALTER TABLE auth_schema.users ADD COLUMN IF NOT EXISTS gender VARCHAR(32);
      ALTER TABLE public.users ADD COLUMN IF NOT EXISTS age INT;
      ALTER TABLE public.products ADD COLUMN IF NOT EXISTS target_gender VARCHAR(24) DEFAULT 'Unisex';
      ALTER TABLE catalog_schema.products ADD COLUMN IF NOT EXISTS target_gender VARCHAR(24) DEFAULT 'Unisex';
      ALTER TABLE public.products ADD COLUMN IF NOT EXISTS imgs JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE catalog_schema.products ADD COLUMN IF NOT EXISTS imgs JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE public.products ADD COLUMN IF NOT EXISTS sizes JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE catalog_schema.products ADD COLUMN IF NOT EXISTS sizes JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS size_stock JSONB DEFAULT '{}'::jsonb;
      ALTER TABLE catalog_schema.product_variants ADD COLUMN IF NOT EXISTS size_stock JSONB DEFAULT '{}'::jsonb;

      CREATE TABLE IF NOT EXISTS public.order_notifications (
        id VARCHAR(64) PRIMARY KEY,
        order_number VARCHAR(64),
        user_mobile VARCHAR(32) NOT NULL,
        user_email VARCHAR(255),
        channel VARCHAR(64) NOT NULL DEFAULT 'IN_APP',
        event_type VARCHAR(48) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message_body TEXT NOT NULL,
        delivery_status VARCHAR(128) NOT NULL DEFAULT 'DELIVERED',
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE public.order_notifications ALTER COLUMN channel TYPE VARCHAR(64);
      ALTER TABLE public.order_notifications ALTER COLUMN delivery_status TYPE VARCHAR(128);
      CREATE INDEX IF NOT EXISTS idx_ord_notif_mob ON public.order_notifications (user_mobile, created_at DESC);

      CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
        id VARCHAR(64) PRIMARY KEY,
        wa_message_id VARCHAR(128),
        customer_mobile VARCHAR(32) NOT NULL,
        customer_name VARCHAR(120),
        direction VARCHAR(16) NOT NULL DEFAULT 'INBOUND',
        message_text TEXT NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_wa_msg_mob ON public.whatsapp_messages (customer_mobile, created_at DESC);

      CREATE TABLE IF NOT EXISTS public.user_wallets (
        wallet_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_mobile VARCHAR(20) UNIQUE NOT NULL,
        balance_points INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.wallet_transactions (
        transaction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_mobile VARCHAR(20) NOT NULL,
        type VARCHAR(20) NOT NULL,
        points INT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        order_id VARCHAR(50),
        description TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'SUCCESS',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.admin_users (
        id VARCHAR(64) PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        password_hash TEXT NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'VIEWER_ADMIN',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.coupons (
        coupon_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(50) UNIQUE NOT NULL,
        type VARCHAR(10) NOT NULL DEFAULT 'P',
        val DECIMAL(10, 2) NOT NULL,
        max_discount DECIMAL(10, 2) DEFAULT 1000000,
        min_order DECIMAL(10, 2) DEFAULT 0,
        discount_type VARCHAR(15),
        discount_value DECIMAL(10, 2),
        min_order_amount DECIMAL(10, 2),
        max_discount_cap DECIMAL(10, 2),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS type VARCHAR(10);
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS val DECIMAL(10, 2);
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS max_discount DECIMAL(10, 2) DEFAULT 1000000;
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS min_order DECIMAL(10, 2) DEFAULT 0;
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS discount_type VARCHAR(15);
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS discount_value DECIMAL(10, 2);
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS min_order_amount DECIMAL(10, 2);
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS max_discount_cap DECIMAL(10, 2);
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

      CREATE TABLE IF NOT EXISTS public.categories (
        category_id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        slug VARCHAR(120) UNIQUE NOT NULL,
        hsn_code VARCHAR(20),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.authenticity_certificates (
        certificate_id VARCHAR(64) PRIMARY KEY,
        order_id VARCHAR(64) NOT NULL,
        user_id VARCHAR(64),
        product_id VARCHAR(64),
        product_name VARCHAR(255),
        variant_title VARCHAR(120),
        serial_number VARCHAR(100) UNIQUE NOT NULL,
        material_grade VARCHAR(120) DEFAULT 'Grade 1 Certified Luxury Spec',
        artisan_seal VARCHAR(100) DEFAULT 'Master Seal · Orayve Atelier',
        issued_at TIMESTAMPTZ DEFAULT NOW(),
        warranty_until TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '365 days'),
        status VARCHAR(30) DEFAULT 'ACTIVE',
        metadata JSONB DEFAULT '{}'
      );

      ALTER TABLE public.authenticity_certificates ADD COLUMN IF NOT EXISTS user_mobile VARCHAR(32);
      ALTER TABLE public.authenticity_certificates ADD COLUMN IF NOT EXISTS warranty_code VARCHAR(80);
      SELECT setval(pg_get_serial_sequence('public.categories', 'category_id'), COALESCE((SELECT MAX(category_id) FROM public.categories), 1));

      ALTER TABLE public.users ADD COLUMN IF NOT EXISTS lifetime_spent DECIMAL(12, 2) DEFAULT 0;
      ALTER TABLE public.users ADD COLUMN IF NOT EXISTS vip_tier VARCHAR(20) DEFAULT 'SILVER';

      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS swap_type VARCHAR(30);
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_awb VARCHAR(50);
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS courier_partner VARCHAR(50) DEFAULT 'Blue Dart Luxury';
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS transit_hub VARCHAR(100) DEFAULT 'Orayve Luxury Central Hub · Mumbai';
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS eta_timestamp TIMESTAMPTZ;

      ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_vault_exclusive BOOLEAN DEFAULT FALSE;

      CREATE TABLE IF NOT EXISTS public.visitor_counters (
        id VARCHAR(50) PRIMARY KEY,
        total_visits BIGINT DEFAULT 1,
        unique_visitors BIGINT DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      INSERT INTO public.visitor_counters (id, total_visits, unique_visitors)
      VALUES ('global_storefront', 1, 1)
      ON CONFLICT (id) DO NOTHING;

      CREATE TABLE IF NOT EXISTS public.visitor_sessions (
        session_id VARCHAR(100) PRIMARY KEY,
        user_id VARCHAR(100),
        user_name VARCHAR(100),
        ip_hash VARCHAR(100),
        user_agent TEXT,
        path VARCHAR(255) DEFAULT '/',
        last_seen TIMESTAMPTZ DEFAULT NOW(),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.website_feedbacks (
        id VARCHAR(50) PRIMARY KEY,
        user_id VARCHAR(100),
        name VARCHAR(150) NOT NULL,
        contact VARCHAR(150),
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        category VARCHAR(100) DEFAULT 'Overall Experience',
        feedback_points JSONB DEFAULT '[]'::jsonb,
        feedback_text TEXT,
        word_count INTEGER DEFAULT 0,
        media_attachments JSONB DEFAULT '[]'::jsonb,
        device_info JSONB DEFAULT '{}'::jsonb,
        status VARCHAR(50) DEFAULT 'NEW',
        admin_notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.search_logs (
        id BIGSERIAL PRIMARY KEY,
        query VARCHAR(200) NOT NULL,
        results_count INT DEFAULT 0,
        selected_product_id VARCHAR(64),
        user_mobile VARCHAR(20),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.chatbot_interactions (
        interaction_id VARCHAR(64) PRIMARY KEY,
        session_id VARCHAR(128),
        user_mobile VARCHAR(32),
        user_name VARCHAR(120),
        user_message TEXT NOT NULL,
        bot_reply TEXT NOT NULL,
        detected_intent VARCHAR(64) DEFAULT 'general',
        sentiment VARCHAR(32) DEFAULT 'neutral',
        matched_products_count INT DEFAULT 0,
        action_taken VARCHAR(120),
        device_type VARCHAR(32) DEFAULT 'Desktop',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.user_behavior_events (
        event_id VARCHAR(64) PRIMARY KEY,
        user_mobile VARCHAR(32),
        user_name VARCHAR(120),
        session_id VARCHAR(128),
        event_type VARCHAR(32) NOT NULL,
        product_id VARCHAR(64),
        product_title VARCHAR(255),
        category VARCHAR(100),
        color VARCHAR(64),
        price NUMERIC(10, 2),
        query_text TEXT,
        metadata JSONB DEFAULT '{}'::jsonb,
        device_type VARCHAR(32) DEFAULT 'Desktop',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_ube_mobile_created ON public.user_behavior_events (user_mobile, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_ube_session_created ON public.user_behavior_events (session_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_ube_type_created ON public.user_behavior_events (event_type, created_at DESC);

      CREATE TABLE IF NOT EXISTS public.user_preference_profiles (
        profile_key VARCHAR(128) PRIMARY KEY,
        user_mobile VARCHAR(32),
        user_name VARCHAR(120),
        category_scores JSONB DEFAULT '{}'::jsonb,
        color_scores JSONB DEFAULT '{}'::jsonb,
        recent_searches JSONB DEFAULT '[]'::jsonb,
        viewed_product_ids JSONB DEFAULT '[]'::jsonb,
        wishlisted_product_ids JSONB DEFAULT '[]'::jsonb,
        ordered_product_ids JSONB DEFAULT '[]'::jsonb,
        recent_queries JSONB DEFAULT '[]'::jsonb,
        avg_price_min NUMERIC(10,2) DEFAULT 0,
        avg_price_max NUMERIC(10,2) DEFAULT 0,
        total_events INT DEFAULT 0,
        search_count INT DEFAULT 0,
        view_count INT DEFAULT 0,
        wishlist_count INT DEFAULT 0,
        order_count INT DEFAULT 0,
        chat_count INT DEFAULT 0,
        last_active_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_upp_last_active ON public.user_preference_profiles (last_active_at DESC);
      CREATE INDEX IF NOT EXISTS idx_upp_mobile ON public.user_preference_profiles (user_mobile);

      INSERT INTO public.coupons (code, type, val, max_discount, min_order, discount_type, discount_value, max_discount_cap, min_order_amount, is_active)
      VALUES 
        ('WELCOME15', 'P', 15, 500, 500, 'P', 15, 500, 500, TRUE),
        ('ORAYVE200', 'F', 200, 200, 999, 'F', 200, 200, 999, TRUE)
      ON CONFLICT (code) DO NOTHING;
    `);

    client.release();
    console.log('[DB] All PostgreSQL schemas & tables verified.');
    return true;
  } catch (err) {
    console.error('[DB] PostgreSQL init error:', err.message);
    return false;
  }
}
