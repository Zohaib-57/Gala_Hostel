"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export function HeroHeader() {
  return (
    <section className="relative overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/hero-image.png"
          alt="Luxury Hotel"
          fill
          className="object-cover"
          priority
          quality={90}
        />
        <div className="absolute inset-0 bg-black/70" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-24 md:py-32 lg:py-40">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              Experience Luxury Like Never Before
            </h1>
            <p className="mt-6 max-w-2xl text-xl text-white/80">
              Indulge in the epitome of luxury at our 5-star hotel, where
              exceptional service meets unparalleled comfort.
            </p>
            <div className="mt-10 flex items-center gap-x-6">
              <Link href="/booking">
                <Button
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-8 py-3 text-base"
                >
                  Book Your Stay
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
