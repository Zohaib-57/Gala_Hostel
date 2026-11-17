"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getSettings, updateSettings, createSettings } from "@/lib/api/settings"
import type { SettingsInsert, SettingsUpdate } from "@/lib/api/settings"

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  })
}

export function useCreateSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (settings: SettingsInsert) => createSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] })
    },
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, settings }: { id: string; settings: SettingsUpdate }) => updateSettings(id, settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] })
    },
  })
}
