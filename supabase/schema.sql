-- =========================================================
-- Gala Hotel Management System - Supabase PostgreSQL Schema
-- Matching Thesis Specifications & types/supabase.ts
-- =========================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. BRANCHES TABLE
CREATE TABLE IF NOT EXISTS public.branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    manager VARCHAR(255) NOT NULL,
    rooms_count INTEGER DEFAULT 0,
    staff_count INTEGER DEFAULT 0,
    revenue NUMERIC(12, 2) DEFAULT 0.00,
    occupancy_rate NUMERIC(5, 2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255),
    full_name VARCHAR(255),
    phone VARCHAR(50),
    role VARCHAR(50) DEFAULT 'customer', -- 'admin', 'employee', 'customer'
    branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. EMPLOYEES TABLE
CREATE TABLE IF NOT EXISTS public.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    role VARCHAR(50) DEFAULT 'employee',
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ROOMS TABLE
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    number VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    max_guests INTEGER NOT NULL DEFAULT 2,
    status VARCHAR(50) DEFAULT 'available', -- 'available', 'occupied', 'maintenance'
    amenities TEXT[] DEFAULT '{}',
    image_urls TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. GUESTS TABLE
CREATE TABLE IF NOT EXISTS public.guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    visits INTEGER DEFAULT 0,
    total_spent NUMERIC(12, 2) DEFAULT 0.00,
    preferences TEXT[] DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'active',
    last_visit TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'upcoming', -- 'upcoming', 'current', 'past', 'cancelled'
    payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'cancelled', 'refunded'
    payment_method VARCHAR(50) DEFAULT 'cash', -- 'cash', 'online'
    total_amount NUMERIC(12, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE,
    hotel_name VARCHAR(255) NOT NULL DEFAULT 'Gala Hotel',
    check_in_time VARCHAR(20) DEFAULT '14:00',
    check_out_time VARCHAR(20) DEFAULT '11:00',
    min_nights INTEGER DEFAULT 1,
    max_nights INTEGER DEFAULT 30,
    breakfast_price NUMERIC(10, 2) DEFAULT 0.00,
    lunch_price NUMERIC(10, 2) DEFAULT 0.00,
    dinner_price NUMERIC(10, 2) DEFAULT 0.00,
    max_guests_per_booking INTEGER DEFAULT 10,
    allow_early_check_in BOOLEAN DEFAULT FALSE,
    allow_late_check_out BOOLEAN DEFAULT FALSE,
    require_credit_card BOOLEAN DEFAULT FALSE,
    send_confirmation_email BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================
-- INDEXES FOR HIGH-PERFORMANCE SEARCH & AVAILABILITY CHECKS
-- =========================================================
CREATE INDEX IF NOT EXISTS idx_rooms_branch ON public.rooms(branch_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON public.rooms(status);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON public.bookings(room_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_bookings_guest ON public.bookings(guest_id);
CREATE INDEX IF NOT EXISTS idx_employees_user ON public.employees(user_id);
CREATE INDEX IF NOT EXISTS idx_guests_email ON public.guests(email);

-- =========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Helper function to get the current user's role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- Branches: Public can read branches; Admins can manage all
CREATE POLICY "Public read branches" ON public.branches FOR SELECT USING (true);
CREATE POLICY "Admin manage branches" ON public.branches FOR ALL USING (public.get_user_role() = 'admin');

-- Rooms: Public can read rooms; Employees and Admins can manage
CREATE POLICY "Public read rooms" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "Staff manage rooms" ON public.rooms FOR ALL USING (
    public.get_user_role() IN ('admin', 'employee')
);

-- Profiles: Users can view their own profile; Admins can view all
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (
    auth.uid() = id OR public.get_user_role() = 'admin'
);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (
    auth.uid() = id OR public.get_user_role() = 'admin'
);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (
    auth.uid() = id OR public.get_user_role() = 'admin'
);

-- Automatic Profile Creation Trigger on Sign-Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Employees: Staff/Admins can view and manage
CREATE POLICY "Staff read employees" ON public.employees FOR SELECT USING (
    public.get_user_role() IN ('admin', 'employee')
);
CREATE POLICY "Admin manage employees" ON public.employees FOR ALL USING (
    public.get_user_role() = 'admin'
);

-- Guests: Public can insert (during checkout); Staff can view & update
CREATE POLICY "Allow guest creation" ON public.guests FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow guest lookup by email" ON public.guests FOR SELECT USING (true);
CREATE POLICY "Staff manage guests" ON public.guests FOR ALL USING (
    public.get_user_role() IN ('admin', 'employee')
);

-- Bookings: Customers can insert bookings; Staff can manage
CREATE POLICY "Public create booking" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read own booking" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Staff manage bookings" ON public.bookings FOR ALL USING (
    public.get_user_role() IN ('admin', 'employee')
);

-- Settings: Public can read general hotel settings; Admins can update
CREATE POLICY "Public read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Admin manage settings" ON public.settings FOR ALL USING (
    public.get_user_role() = 'admin'
);
