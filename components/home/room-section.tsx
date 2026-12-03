"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { getRooms, type Room } from "@/lib/api/rooms";
import { RoomThumbnailGallery } from "@/components/booking/room-thumbnail-gallery";
import type { BookingSearchFilterValues } from "@/components/booking/booking-search-form";

interface RoomsSectionProps {
  filters?: BookingSearchFilterValues;
  onResetFilters?: () => void;
}

export function RoomsSection({ filters, onResetFilters }: RoomsSectionProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const checkInStr = filters?.checkIn
    ? format(filters.checkIn, "yyyy-MM-dd")
    : undefined;
  const checkOutStr = filters?.checkOut
    ? format(filters.checkOut, "yyyy-MM-dd")
    : undefined;

  const hasActiveFilters = Boolean(
    filters?.roomType ||
      filters?.guests ||
      filters?.branchId ||
      checkInStr ||
      checkOutStr
  );

  useEffect(() => {
    let active = true;

    async function fetchRooms() {
      setLoading(true);
      try {
        const res = await getRooms(
          "available",
          undefined,
          {
            filterStatus: "available",
            roomType: filters?.roomType,
            guests: filters?.guests,
            branchId: filters?.branchId,
            checkIn: checkInStr,
            checkOut: checkOutStr,
          },
          1,
          hasActiveFilters ? 8 : 6
        );
        if (active) {
          setRooms(res.data ?? []);
        }
      } catch {
        if (active) {
          setRooms([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchRooms();
    return () => {
      active = false;
    };
  }, [
    filters?.roomType,
    filters?.guests,
    filters?.branchId,
    checkInStr,
    checkOutStr,
    hasActiveFilters,
  ]);

  const buildBookHref = (room: Room) => {
    const params = new URLSearchParams();
    if (checkInStr) params.set("checkIn", checkInStr);
    if (checkOutStr) params.set("checkOut", checkOutStr);
    if (room.branch_id) params.set("branchId", room.branch_id);
    const qs = params.toString();
    return qs ? `/book/${room.id}?${qs}` : `/book/${room.id}`;
  };

  return (
    <section id="rooms" className="py-16 bg-[#1a1a1a]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-white">
            Luxurious Accommodations
          </h2>
          <p className="mt-4 text-lg text-gray-400">
            Choose from our selection of meticulously designed rooms and suites
          </p>
          {hasActiveFilters && !loading && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm text-emerald-400">
              <span>
                Showing {rooms.length} matching room{rooms.length === 1 ? "" : "s"}
              </span>
              {onResetFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onResetFilters}
                  className="border-[#333] text-gray-200 hover:bg-[#2a2a2a]"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-400">
            Loading rooms...
          </div>
        ) : rooms.length === 0 ? (
          <div className="rounded-lg border border-[#333] bg-[#1e1e1e] p-8 text-center text-gray-300">
            <p className="text-lg font-medium">
              No rooms match your selected filters.
            </p>
            <p className="mt-2 text-sm text-gray-400">
              Try adjusting the room type, guest count, or travel dates.
            </p>
            {onResetFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={onResetFilters}
                className="mt-4 border-[#333] text-white hover:bg-[#2a2a2a]"
              >
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="flex w-full flex-col overflow-hidden rounded-lg border border-[#333] bg-[#1e1e1e] shadow-md hover:shadow-lg md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.35rem)]"
              >
                <div className="p-3 pb-0">
                  <RoomThumbnailGallery
                    images={room.image_urls}
                    altPrefix={`Room ${room.number} - ${room.type}`}
                    mainClassName="h-56 w-full rounded-md"
                    thumbClassName="h-12 w-16"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-bold text-white">
                        {room.type.charAt(0).toUpperCase() + room.type.slice(1)}
                      </h3>
                      <span className="rounded bg-[#2b2b2b] px-2 py-0.5 text-xs text-gray-300">
                        Room #{room.number}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center text-sm text-gray-400">
                      <Users className="mr-1 h-4 w-4" />
                      <span>{room.max_guests} Guests</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-white">
                        PKR {room.price.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-400"> / night</span>
                    </div>

                    <Link href={buildBookHref(room)}>
                      <Button className="bg-primary hover:bg-primary/90 text-white">
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link href="/booking">
            <Button
              size="lg"
              className="bg-primary px-4 py-2 rounded-md hover:bg-primary/90"
            >
              View All Rooms
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
