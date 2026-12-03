"use client";

import { useSearchParams } from "next/navigation";
import { useFilteredRooms } from "@/hooks/use-rooms";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingSearchForm } from "@/components/booking/booking-search-form";
import { Button } from "@/components/ui/button";
import SearchRoomCard from "@/components/booking/search-room-card";
import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";

function parseValidDate(raw: string | null): Date | undefined {
  if (!raw) return undefined;
  const parsed = parseISO(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default function BookingPage() {
  const searchParams = useSearchParams();

  const checkInRaw = searchParams.get("checkIn");
  const checkOutRaw = searchParams.get("checkOut");

  const checkIn = parseValidDate(checkInRaw);
  const checkOut = parseValidDate(checkOutRaw);
  const checkInDateStr = checkIn ? format(checkIn, "yyyy-MM-dd") : undefined;
  const checkOutDateStr = checkOut ? format(checkOut, "yyyy-MM-dd") : undefined;
  const guests = searchParams.get("guests") || undefined;
  const roomType = searchParams.get("roomType") || undefined;
  const branchId = searchParams.get("branchId") || undefined;

  const [page, setPage] = useState(1);
  const pageSize = 8;

  // ✅ Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [guests, roomType, branchId, checkInDateStr, checkOutDateStr]);

  const { data, isLoading, isError } = useFilteredRooms(
    {
      filterStatus: "available",
      guests,
      roomType,
      branchId,
      checkIn: checkInDateStr,
      checkOut: checkOutDateStr,
    },
    page
  );

  const rooms = data?.data ?? [];
  const total = data?.count ?? 0;
  const isFallback = Boolean(data?.isFallback);
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="bg-[#0b0f14] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800/40 via-neutral-900 to-black">
      <div className="mx-auto max-w-6xl px-6 py-12 text-white">
        <h1 className="text-4xl font-bold mb-8 text-center">Find Your Room</h1>

        {/* Search Form */}
        <div className="bg-neutral-900 p-6 rounded-2xl shadow-lg mb-10">
          <BookingSearchForm
            defaultValues={{
              checkIn,
              checkOut,
              guests,
              roomType,
              branchId,
            }}
          />
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-semibold mb-6">Available Rooms</h2>

          {/* Filters badges */}
          <div className="mb-6 flex flex-wrap gap-4">
            {checkIn && (
              <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                Check-in: {checkIn.toDateString()}
              </Badge>
            )}
            {checkOut && (
              <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                Check-out: {checkOut.toDateString()}
              </Badge>
            )}
            {guests && (
              <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                {guests} Guest(s)
              </Badge>
            )}
            {roomType && roomType !== "any" && (
              <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                Room Type: {roomType}
              </Badge>
            )}
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-32 w-full rounded-lg bg-neutral-800"
                />
              ))}
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-center">
              <p className="text-red-400 font-semibold text-lg">
                Unable to load rooms from Supabase
              </p>
              <p className="mt-2 text-sm text-gray-300 max-w-lg mx-auto">
                Please ensure your Supabase database credentials are configured in <code className="bg-black/40 px-2 py-0.5 rounded text-emerald-400">.env.local</code> and the tables from <code className="bg-black/40 px-2 py-0.5 rounded text-emerald-400">supabase/schema.sql</code> have been created in your Supabase project.
              </p>
            </div>
          )}

          {/* No rooms */}
          {!isLoading && !isError && rooms.length === 0 && (
            <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-8 text-center text-gray-400">
              <p className="text-lg font-medium text-gray-300">No rooms found matching your search criteria.</p>
              <p className="mt-2 text-sm text-gray-500">
                Try selecting a different room type, &quot;All Branches&quot;, or adjusting your guest count.
              </p>
            </div>
          )}

          {isFallback && (
            <div className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Showing local sample rooms from <code className="text-amber-300">supabase/seed.sql</code> because the Supabase host in <code className="text-amber-300">.env</code> is currently unreachable.
            </div>
          )}

          {/* Rooms list */}
          {!isLoading && !isError && rooms.length > 0 && (
            <>
              <div className="flex flex-col gap-6">
                {rooms.map((room) => (
                  <SearchRoomCard key={room.id} room={room} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-4">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>

                  <span className="text-sm text-gray-400">
                    Page {page} of {totalPages}
                  </span>

                  <Button
                    variant="outline"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
