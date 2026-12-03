"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { getRooms, type Room } from "@/lib/api/rooms";
import { RoomThumbnailGallery } from "@/components/booking/room-thumbnail-gallery";

export function RoomsSection() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRooms() {
      try {
        const res = await getRooms("available", undefined, undefined, 1, 6);
        setRooms(res.data ?? []);
      } catch {
        setRooms([]);
      } finally {
        setLoading(false);
      }
    }

    fetchRooms();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-[#1a1a1a] text-center text-gray-400">
        Loading rooms...
      </section>
    );
  }

  if (rooms.length === 0) {
    return null;
  }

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
        </div>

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

                  <Link href={`/book/${room.id}`}>
                    <Button className="bg-primary hover:bg-primary/90 text-white">
                      Book Now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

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
