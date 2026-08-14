-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUM Types to Create
CREATE TYPE user_role AS ENUM ('USER', 'FACILITY_OWNER', 'ADMIN');
CREATE TYPE booking_status AS ENUM ('CONFIRMED', 'CANCELLED', 'COMPLETED');
CREATE TYPE approval_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- 2. Tables

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR UNIQUE NOT NULL,
    password_hash VARCHAR NOT NULL,
    full_name VARCHAR NOT NULL,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'USER',
    is_verified BOOLEAN DEFAULT FALSE,
    is_banned BOOLEAN DEFAULT FALSE,
    otp_code VARCHAR(6),
    otp_expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE venues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES users(id),
    name VARCHAR NOT NULL,
    description TEXT NOT NULL,
    address TEXT NOT NULL,
    short_location VARCHAR NOT NULL,
    sports_supported TEXT[],
    amenities TEXT[],
    approval_status approval_status DEFAULT 'PENDING',
    admin_comments TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE venue_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE
);

CREATE TABLE courts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL,
    sport_type VARCHAR NOT NULL,
    price_per_hour NUMERIC(10,2) NOT NULL,
    operating_start TIME NOT NULL,
    operating_end TIME NOT NULL
);

CREATE TABLE time_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    court_id UUID REFERENCES courts(id) ON DELETE CASCADE,
    start_datetime TIMESTAMPTZ NOT NULL,
    end_datetime TIMESTAMPTZ NOT NULL,
    is_maintenance BOOLEAN DEFAULT FALSE
);

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    court_id UUID REFERENCES courts(id),
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    total_price NUMERIC(10,2) NOT NULL,
    status booking_status DEFAULT 'CONFIRMED',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Indexes for optimization

-- Indexes on email and booking_date
-- Note: Email already has a UNIQUE constraint which creates an index, but an explicit one can be useful or we can just rely on the unique index.
-- We will add it explicitly just in case as requested, though PostgreSQL auto-creates it for UNIQUE.
-- CREATE INDEX idx_users_email ON users(email); -- (Skipped to avoid duplicate index, UNIQUE does this)
CREATE INDEX idx_bookings_booking_date ON bookings(booking_date);

-- Indexes on foreign keys
CREATE INDEX idx_venues_owner_id ON venues(owner_id);
CREATE INDEX idx_venue_photos_venue_id ON venue_photos(venue_id);
CREATE INDEX idx_courts_venue_id ON courts(venue_id);
CREATE INDEX idx_time_slots_court_id ON time_slots(court_id);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_court_id ON bookings(court_id);
CREATE INDEX idx_reviews_venue_id ON reviews(venue_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
