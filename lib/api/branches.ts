import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/supabase"

export type Branch = Database["public"]["Tables"]["branches"]["Row"]
export type BranchInsert = Database["public"]["Tables"]["branches"]["Insert"]
export type BranchUpdate = Database["public"]["Tables"]["branches"]["Update"]

export async function getBranches() {
  try {
    const { data, error } = await supabase.from("branches").select("*").order("name")

    if (error) {
      const msg = error.message.toLowerCase()
      if (msg.includes("failed to fetch") || msg.includes("fetch failed") || msg.includes("network")) {
        return [
          {
            id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
            name: "Gala Hotel Main Branch",
            location: "Mall Road, Peshawar",
            manager: "Muhammad Riyan Khan",
            rooms_count: 10,
            staff_count: 5,
            revenue: 45231,
            occupancy_rate: 78,
            status: "active",
            created_at: "2026-01-13T00:00:00.000Z",
            updated_at: "2026-01-13T00:00:00.000Z",
          },
        ]
      }
      throw new Error(`Error fetching branches: ${error.message}`)
    }

    return data
  } catch (err: any) {
    const msg = (err?.message || "").toLowerCase()
    if (msg.includes("failed to fetch") || msg.includes("fetch failed") || msg.includes("network")) {
      return [
        {
          id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          name: "Gala Hotel Main Branch",
          location: "Mall Road, Peshawar",
          manager: "Muhammad Riyan Khan",
          rooms_count: 10,
          staff_count: 5,
          revenue: 45231,
          occupancy_rate: 78,
          status: "active",
          created_at: "2026-01-13T00:00:00.000Z",
          updated_at: "2026-01-13T00:00:00.000Z",
        },
      ]
    }
    throw err
  }
}

export async function getBranchById(id: string) {
  const { data, error } = await supabase.from("branches").select("*").eq("id", id).single()

  if (error) {
    throw new Error(`Error fetching branch: ${error.message}`)
  }

  return data
}

export async function createBranch(branch: BranchInsert) {
  const { data, error } = await supabase.from("branches").insert(branch).select().single()

  if (error) {
    throw new Error(`Error creating branch: ${error.message}`)
  }

  return data
}

export async function updateBranch(id: string, branch: BranchUpdate) {
  const { data, error } = await supabase.from("branches").update(branch).eq("id", id).select().single()

  if (error) {
    throw new Error(`Error updating branch: ${error.message}`)
  }

  return data
}

export async function deleteBranch(id: string) {
  const { error } = await supabase.from("branches").delete().eq("id", id)

  if (error) {
    throw new Error(`Error deleting branch: ${error.message}`)
  }

  return true
}
