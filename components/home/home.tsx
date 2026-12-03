"use client";

import { useState } from "react";
import {
  BookingSearchForm,
  type BookingSearchFilterValues,
} from "../booking/booking-search-form";
import { AmenitiesSection } from "./ameneties-section";
import { CallToAction } from "./call-to-action";
import { FeaturesSection } from "./features-section";
import { HeroHeader } from "./hero-header";
import { RoomsSection } from "./room-section";
import { SiteFooter } from "./site-footer";
import { TestimonialsSection } from "./testimonial-section";

export default function Home() {
  const [filters, setFilters] = useState<BookingSearchFilterValues>({});

  return (
    <div className="flex min-h-screen flex-col bg-[#121212] text-white">
      <HeroHeader />
      <div className="relative z-20 mx-auto -mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#1a1a1a] p-4 shadow-lg border border-[#333]">
          <BookingSearchForm
            defaultValues={filters}
            onFilterChange={setFilters}
          />
        </div>
      </div>
      <FeaturesSection />
      <RoomsSection
        filters={filters}
        onResetFilters={() => setFilters({})}
      />
      <AmenitiesSection />
      <TestimonialsSection />
      <CallToAction />
      <SiteFooter />
    </div>
  );
}
