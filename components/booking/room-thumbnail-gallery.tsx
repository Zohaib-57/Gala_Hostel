"use client";

import { useEffect, useState } from "react";

interface RoomThumbnailGalleryProps {
  images?: string[] | null;
  altPrefix: string;
  mainClassName?: string;
  thumbClassName?: string;
  containerClassName?: string;
}

/**
 * Displays a room's primary image and a flex strip of clickable thumbnails
 * for each image associated with the room.
 */
export function RoomThumbnailGallery({
  images,
  altPrefix,
  mainClassName = "h-48 w-full",
  thumbClassName = "h-12 w-16",
  containerClassName = "flex flex-col gap-2",
}: RoomThumbnailGalleryProps) {
  const normalizedImages =
    Array.isArray(images) && images.length > 0
      ? images
      : ["/room-placeholder.jpg"];

  const [activeImage, setActiveImage] = useState(normalizedImages[0]);

  useEffect(() => {
    setActiveImage(normalizedImages[0]);
  }, [normalizedImages[0]]);

  return (
    <div className={containerClassName}>
      <div className={`relative overflow-hidden bg-black ${mainClassName}`}>
        <img
          src={activeImage}
          alt={altPrefix}
          className="h-full w-full object-cover transition-transform duration-300"
        />
      </div>

      {normalizedImages.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {normalizedImages.map((img, idx) => {
            const isActive = activeImage === img;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImage(img)}
                aria-label={`View ${altPrefix} image ${idx + 1}`}
                className={`overflow-hidden rounded border transition-all ${thumbClassName} ${
                  isActive
                    ? "border-emerald-400 ring-1 ring-emerald-400"
                    : "border-white/15 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`${altPrefix} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
