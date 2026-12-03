"use client";

import { RoomThumbnailGallery } from "@/components/booking/room-thumbnail-gallery";

export function RoomImagePreview({ images }: { images: string[] }) {
  return (
    <RoomThumbnailGallery
      images={images}
      altPrefix="Room preview"
      mainClassName="h-80 w-full rounded-lg"
      thumbClassName="h-20 w-28"
      containerClassName="flex flex-col gap-4 mb-8"
    />
  );
}
