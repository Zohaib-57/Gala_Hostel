import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/supabase";
import { filterSampleRooms, getSampleRoomById } from "@/lib/sample-rooms";

export type Room = Database["public"]["Tables"]["rooms"]["Row"] & {
  branches?: { id?: string; name?: string } | null;
};
export type RoomInsert = Database["public"]["Tables"]["rooms"]["Insert"];
export type RoomUpdate = Database["public"]["Tables"]["rooms"]["Update"];

function isSupabaseUnreachableError(message?: string): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes("failed to fetch") ||
    lower.includes("fetch failed") ||
    lower.includes("network") ||
    lower.includes("enotfound") ||
    lower.includes("placeholder")
  );
}

export async function getRooms(
  filterStatus?: string,
  branchId?: string,
  filters?: {
    filterStatus?: string;
    branchId?: string;
    roomType?: string;
    guests?: string;
    checkIn?: string;
    checkOut?: string;
  },
  page = 1,
  pageSize = 8
): Promise<{ data: Room[]; count: number | null; isFallback?: boolean }> {
  try {
    let unavailableRoomIds: string[] = [];
    if (filters?.checkIn && filters?.checkOut && filters.checkOut > filters.checkIn) {
      const { data: conflictingBookings } = await supabase
        .from("bookings")
        .select("room_id")
        .neq("status", "cancelled")
        .neq("payment_status", "cancelled")
        .lt("check_in", filters.checkOut)
        .gt("check_out", filters.checkIn);

      if (conflictingBookings && conflictingBookings.length > 0) {
        unavailableRoomIds = Array.from(
          new Set(conflictingBookings.map((b) => b.room_id).filter(Boolean))
        );
      }
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    let query = supabase
      .from("rooms")
      .select("* , branches:branch_id (id, name)", { count: "exact" })
      .range(from, to);

    if (unavailableRoomIds.length > 0) {
      query = query.not("id", "in", `(${unavailableRoomIds.join(",")})`);
    }

    if (filters?.filterStatus) {
      query = query.eq("status", filters?.filterStatus);
    }

    if (filters?.branchId) {
      query = query.eq("branch_id", filters?.branchId);
    }

    if (filters?.roomType && filters?.roomType !== "any") {
      query = query.ilike("type", `%${filters.roomType}%`);
    }
    if (filters?.guests) {
      query = query.gte("max_guests", parseInt(filters?.guests, 10));
    }
    if (filterStatus) {
      query = query.eq("status", filterStatus);
    }

    if (branchId) {
      query = query.eq("branch_id", branchId);
    }
    const { data, error, count } = await query.order("number");

    if (error) {
      if (isSupabaseUnreachableError(error.message)) {
        return filterSampleRooms(filterStatus, branchId, filters, page, pageSize);
      }
      throw new Error(`Error fetching rooms: ${error.message}`);
    }
    return { data: data ?? [], count, isFallback: false };
  } catch (err: any) {
    if (isSupabaseUnreachableError(err?.message)) {
      return filterSampleRooms(filterStatus, branchId, filters, page, pageSize);
    }
    console.error("Exception in getRooms:", err);
    throw err;
  }
}

export async function getRoomById(id: string) {
  try {
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (isSupabaseUnreachableError(error.message)) {
        const sample = getSampleRoomById(id);
        if (sample) return sample;
      }
      throw new Error(`Error fetching room: ${error.message}`);
    }

    return data;
  } catch (err: any) {
    if (isSupabaseUnreachableError(err?.message)) {
      const sample = getSampleRoomById(id);
      if (sample) return sample;
    }
    throw err;
  }
}

export async function createRoom(room: RoomInsert) {
  const { data, error } = await supabase.from("rooms").insert(room).select()
    .single();

  if (error) {
    throw new Error(`Error creating room: ${error.message}`);
  }

  return data;
}

export async function updateRoom(id: string, room: RoomUpdate) {
  const { data, error } = await supabase.from("rooms").update(room).eq("id", id)
    .select().single();

  if (error) {
    throw new Error(`Error updating room: ${error.message}`);
  }

  return data;
}

export async function deleteRoom(id: string) {
  const { error } = await supabase.from("rooms").delete().eq("id", id);

  if (error) {
    throw new Error(`Error deleting room: ${error.message}`);
  }

  return true;
}
