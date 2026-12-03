import type { Room } from "@/lib/api/rooms";

const MAIN_BRANCH_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
const MAIN_BRANCH = {
  id: MAIN_BRANCH_ID,
  name: "Gala Hotel Main Branch",
};

const NOW_ISO = "2026-01-13T00:00:00.000Z";

export const SAMPLE_ROOMS: Room[] = [
  {
    id: "f1a2b3c4-d5e6-7890-1234-567890abcdef",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "103",
    type: "Standard Room",
    price: 8500,
    max_guests: 2,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "Queen Bed", "Smart TV", "Tea & Coffee Maker"],
    image_urls: ["/rooms/standard-room.jpg", "/room-service.jpg", "/rooms/marble-bathroom.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "a2b3c4d5-e6f7-8901-2345-678901bcdef0",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "104",
    type: "Standard Twin",
    price: 9500,
    max_guests: 2,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "Twin Beds", "Workspace", "Free Parking"],
    image_urls: ["/rooms/twin-room.jpg", "/parking.jpg", "/room-service.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "c3d4e5f6-a7b8-9012-cdef-123456789012",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "101",
    type: "Deluxe Suite",
    price: 15000,
    max_guests: 2,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "King Bed", "Room Service", "Smart TV", "Balcony"],
    image_urls: ["/rooms/deluxe-king.jpg", "/rooms/marble-bathroom.jpg", "/rooms/suite-lounge.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "b3c4d5e6-f7a8-9012-3456-789012cdef01",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "202",
    type: "Deluxe Balcony",
    price: 16500,
    max_guests: 3,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "King Bed", "Private Balcony", "Room Service", "Smart TV"],
    image_urls: ["/rooms/deluxe-balcony.jpg", "/rooms/marble-bathroom.jpg", "/room-service.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "d4e5f6a7-b8c9-0123-def1-234567890123",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "102",
    type: "Executive Room",
    price: 18500,
    max_guests: 2,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "King Bed", "Work Desk", "Lounge Sofa", "Smart TV"],
    image_urls: ["/rooms/executive-room.jpg", "/rooms/suite-lounge.jpg", "/rooms/marble-bathroom.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "e5f6a7b8-c9d0-1234-ef12-345678901234",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "201",
    type: "Family Suite",
    price: 22000,
    max_guests: 4,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "2 Double Beds", "Dining Area", "Smart TV", "Mini Fridge"],
    image_urls: ["/rooms/family-suite.jpg", "/rooms/suite-lounge.jpg", "/room-service.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "c4d5e6f7-a8b9-0123-4567-890123def012",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "301",
    type: "Royal Suite",
    price: 32000,
    max_guests: 4,
    status: "available",
    amenities: ["WiFi", "Air Conditioning", "King Bed", "Private Lounge", "Soaking Tub", "Butler Service"],
    image_urls: ["/rooms/royal-suite.jpg", "/rooms/suite-lounge.jpg", "/rooms/marble-bathroom.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: "d5e6f7a8-b9c0-1234-5678-901234ef0123",
    branch_id: MAIN_BRANCH_ID,
    branches: MAIN_BRANCH,
    number: "302",
    type: "Penthouse Suite",
    price: 45000,
    max_guests: 6,
    status: "available",
    amenities: ["WiFi", "Panoramic View", "King Bed", "Private Lounge", "Spa Bath", "VIP Airport Transfer"],
    image_urls: ["/rooms/penthouse-suite.jpg", "/rooms/royal-suite.jpg", "/rooms/marble-bathroom.jpg"],
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
];

export function filterSampleRooms(
  filterStatus?: string,
  branchId?: string,
  filters?: {
    filterStatus?: string;
    branchId?: string;
    roomType?: string;
    guests?: string;
  },
  page = 1,
  pageSize = 8
) {
  const effectiveStatus = filters?.filterStatus || filterStatus;
  const effectiveBranchId = filters?.branchId || branchId;

  const filtered = SAMPLE_ROOMS.filter((room) => {
    if (effectiveStatus && room.status !== effectiveStatus) return false;
    if (effectiveBranchId && room.branch_id !== effectiveBranchId) return false;
    if (
      filters?.roomType &&
      filters.roomType !== "any" &&
      !room.type.toLowerCase().includes(filters.roomType.toLowerCase())
    ) {
      return false;
    }
    if (filters?.guests && room.max_guests < parseInt(filters.guests, 10)) {
      return false;
    }
    return true;
  }).sort((a, b) => a.number.localeCompare(b.number));

  const from = (page - 1) * pageSize;
  const paged = filtered.slice(from, from + pageSize);

  return {
    data: paged,
    count: filtered.length,
    isFallback: true,
  };
}

export function getSampleRoomById(id: string): Room | null {
  return SAMPLE_ROOMS.find((room) => room.id === id) ?? null;
}
