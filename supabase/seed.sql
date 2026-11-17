-- =========================================================
-- Gala Hotel Management System - Seed Data
-- =========================================================

-- Insert default main branch
INSERT INTO public.branches (id, name, location, manager, rooms_count, staff_count, revenue, occupancy_rate, status)
VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Gala Hotel Main Branch',
    'Mall Road, Peshawar',
    'Muhammad Riyan Khan',
    10,
    5,
    45231.00,
    78.00,
    'active'
) ON CONFLICT (id) DO NOTHING;

-- Insert default settings
INSERT INTO public.settings (
    id,
    branch_id,
    hotel_name,
    check_in_time,
    check_out_time,
    min_nights,
    max_nights,
    breakfast_price,
    lunch_price,
    dinner_price,
    max_guests_per_booking,
    allow_early_check_in,
    allow_late_check_out,
    require_credit_card,
    send_confirmation_email
) VALUES (
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Gala Hotel Peshawar',
    '14:00',
    '11:00',
    1,
    30,
    1500.00,
    2500.00,
    3000.00,
    6,
    true,
    true,
    false,
    true
) ON CONFLICT (id) DO NOTHING;

-- Insert sample rooms
INSERT INTO public.rooms (
    id,
    branch_id,
    number,
    type,
    price,
    max_guests,
    status,
    amenities,
    image_urls
) VALUES 
(
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '101',
    'Deluxe Suite',
    15000.00,
    2,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'King Bed', 'Room Service', 'Smart TV', 'Balcony'],
    ARRAY['/room-placeholder.jpg']
),
(
    'd4e5f6a7-b8c9-0123-def1-234567890123',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '102',
    'Executive Room',
    12000.00,
    2,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'Queen Bed', 'Workspace', 'Smart TV'],
    ARRAY['/room-placeholder.jpg']
),
(
    'e5f6a7b8-c9d0-1234-ef12-345678901234',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '201',
    'Family Suite',
    22000.00,
    4,
    'available',
    ARRAY['WiFi', 'Air Conditioning', '2 Double Beds', 'Kitchenette', 'Dining Area', 'Smart TV'],
    ARRAY['/room-placeholder.jpg']
) ON CONFLICT (id) DO NOTHING;
