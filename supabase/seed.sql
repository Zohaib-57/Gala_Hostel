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

-- Insert sample rooms (each with a unique cover thumbnail and 3 distinct gallery images)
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
    ARRAY['/rooms/deluxe-king.jpg', '/rooms/marble-bathroom.jpg', '/rooms/suite-lounge.jpg']
),
(
    'd4e5f6a7-b8c9-0123-def1-234567890123',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '102',
    'Executive Room',
    18500.00,
    2,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'King Bed', 'Work Desk', 'Lounge Sofa', 'Smart TV'],
    ARRAY['/rooms/executive-room.jpg', '/rooms/suite-lounge.jpg', '/rooms/marble-bathroom.jpg']
),
(
    'f1a2b3c4-d5e6-7890-1234-567890abcdef',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '103',
    'Standard Room',
    8500.00,
    2,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'Queen Bed', 'Smart TV', 'Tea & Coffee Maker'],
    ARRAY['/rooms/standard-room.jpg', '/room-service.jpg', '/rooms/marble-bathroom.jpg']
),
(
    'a2b3c4d5-e6f7-8901-2345-678901bcdef0',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '104',
    'Standard Twin',
    9500.00,
    2,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'Twin Beds', 'Workspace', 'Free Parking'],
    ARRAY['/rooms/twin-room.jpg', '/parking.jpg', '/room-service.jpg']
),
(
    'e5f6a7b8-c9d0-1234-ef12-345678901234',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '201',
    'Family Suite',
    22000.00,
    4,
    'available',
    ARRAY['WiFi', 'Air Conditioning', '2 Double Beds', 'Dining Area', 'Smart TV', 'Mini Fridge'],
    ARRAY['/rooms/family-suite.jpg', '/rooms/suite-lounge.jpg', '/room-service.jpg']
),
(
    'b3c4d5e6-f7a8-9012-3456-789012cdef01',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '202',
    'Deluxe Balcony',
    16500.00,
    3,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'King Bed', 'Private Balcony', 'Room Service', 'Smart TV'],
    ARRAY['/rooms/deluxe-balcony.jpg', '/rooms/marble-bathroom.jpg', '/room-service.jpg']
),
(
    'c4d5e6f7-a8b9-0123-4567-890123def012',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '301',
    'Royal Suite',
    32000.00,
    4,
    'available',
    ARRAY['WiFi', 'Air Conditioning', 'King Bed', 'Private Lounge', 'Soaking Tub', 'Butler Service'],
    ARRAY['/rooms/royal-suite.jpg', '/rooms/suite-lounge.jpg', '/rooms/marble-bathroom.jpg']
),
(
    'd5e6f7a8-b9c0-1234-5678-901234ef0123',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '302',
    'Penthouse Suite',
    45000.00,
    6,
    'available',
    ARRAY['WiFi', 'Panoramic View', 'King Bed', 'Private Lounge', 'Spa Bath', 'VIP Airport Transfer'],
    ARRAY['/rooms/penthouse-suite.jpg', '/rooms/royal-suite.jpg', '/rooms/marble-bathroom.jpg']
)
ON CONFLICT (id) DO UPDATE SET
    number = EXCLUDED.number,
    type = EXCLUDED.type,
    price = EXCLUDED.price,
    max_guests = EXCLUDED.max_guests,
    status = EXCLUDED.status,
    amenities = EXCLUDED.amenities,
    image_urls = EXCLUDED.image_urls;
