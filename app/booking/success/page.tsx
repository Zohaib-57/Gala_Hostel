"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Loader2, Printer } from "lucide-react";
import { supabase } from "@/lib/supabase";

function formatDisplayDate(value?: string | null): string {
  if (!value) return "N/A";
  const parsed = parseISO(value);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(value);
    return Number.isNaN(fallback.getTime())
      ? value
      : format(fallback, "EEE, MMM d, yyyy");
  }
  return format(parsed, "EEE, MMM d, yyyy");
}

function calculateNights(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = parseISO(checkIn);
  const end = parseISO(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  return Math.max(1, differenceInCalendarDays(end, start));
}

export default function BookingSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [error, setError] = useState("");

  const bookingId = searchParams.get("booking_id");
  const sessionId = searchParams.get("session_id");
  const isCashParam = searchParams.get("cash") === "true";

  useEffect(() => {
    const verifyAndLoadBooking = async () => {
      if (!bookingId) {
        setError("Booking ID is missing");
        setIsLoading(false);
        return;
      }

      try {
        if (sessionId) {
          const response = await fetch(
            `/api/verify-checkout-session?session_id=${encodeURIComponent(sessionId)}&booking_id=${encodeURIComponent(bookingId)}`
          );
          const result = await response.json();
          if (!response.ok || !result.verified) {
            throw new Error(result.error || "Payment could not be verified");
          }
        }

        const { data: booking, error: bookingError } = await supabase
          .from("bookings")
          .select("*, rooms(*), guests(*), branches:branch_id(name, location)")
          .eq("id", bookingId)
          .single();

        if (bookingError || !booking) {
          throw new Error("Booking not found");
        }

        if (sessionId && booking.payment_status !== "paid") {
          throw new Error(
            "Payment is being confirmed. Please refresh in a moment."
          );
        }

        setBookingDetails(booking);
        setIsLoading(false);
      } catch (err: any) {
        console.error("Error loading booking invoice:", err);
        setError(err.message || "Failed to load booking confirmation");
        setIsLoading(false);
      }
    };

    verifyAndLoadBooking();
  }, [bookingId, sessionId]);

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto mt-10 p-6 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
        <h2 className="text-xl font-bold text-white">
          Confirming your booking...
        </h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto mt-10 p-6">
        <Card className="bg-[#1e1e1e] border-[#333] p-6 text-white">
          <h2 className="text-xl font-bold text-red-400 mb-4">Error</h2>
          <p className="mb-6 text-gray-300">{error}</p>
          <Button onClick={() => router.push("/")} className="w-full">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  const isCashBooking =
    isCashParam || bookingDetails?.payment_method === "cash";
  const nights = calculateNights(
    bookingDetails?.check_in,
    bookingDetails?.check_out
  );
  const nightlyRate = Number(bookingDetails?.rooms?.price ?? 0);
  const roomSubtotal = nightlyRate * nights;
  const grandTotal = Number(bookingDetails?.total_amount ?? roomSubtotal);
  const taxAmount = Math.max(0, grandTotal - roomSubtotal);

  return (
    <div className="max-w-2xl mx-auto my-10 px-4">
      <Card className="bg-[#1e1e1e] border-[#333] p-6 sm:p-8 text-white">
        {/* Confirmation Header */}
        <div className="text-center border-b border-[#333] pb-6 mb-6">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-3" />
          <h1 className="text-2xl sm:text-3xl font-bold">
            Booking Confirmed!
          </h1>
          <p className="text-gray-400 mt-1">
            {isCashBooking
              ? "Your reservation is confirmed. Payment will be collected in person (Cash) at check-in."
              : "Your online payment was successful and your booking is confirmed."}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Badge className="bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 capitalize">
              Booking: {bookingDetails?.status || "upcoming"}
            </Badge>
            <Badge
              variant="outline"
              className="border-[#444] text-gray-200 capitalize"
            >
              Method: {isCashBooking ? "Cash (Pay at Hotel)" : "Online (Card)"}
            </Badge>
            <Badge
              variant="outline"
              className={
                bookingDetails?.payment_status === "paid"
                  ? "border-emerald-500/40 text-emerald-300"
                  : "border-amber-500/40 text-amber-300"
              }
            >
              Payment:{" "}
              {bookingDetails?.payment_status === "paid"
                ? "Paid"
                : "Pending (Due at Check-in)"}
            </Badge>
          </div>
        </div>

        {/* Invoice Metadata */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-400 mb-6">
          <div>
            <span className="text-gray-500">Invoice / Booking ID: </span>
            <span className="font-mono text-gray-200">{bookingDetails?.id}</span>
          </div>
          <div>
            <span className="text-gray-500">Issued: </span>
            <span className="text-gray-200">
              {formatDisplayDate(bookingDetails?.created_at)}
            </span>
          </div>
        </div>

        {/* Guest & Hotel Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#333] pb-6 mb-6 text-sm">
          <div className="space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Guest Information
            </h2>
            <p className="font-medium text-white">
              {bookingDetails?.guests?.name || "Guest"}
            </p>
            <p className="text-gray-300">
              {bookingDetails?.guests?.email || "N/A"}
            </p>
            <p className="text-gray-400">
              Phone: {bookingDetails?.guests?.phone || "Not provided"}
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Room &amp; Branch Details
            </h2>
            <p className="font-medium text-white">
              {bookingDetails?.branches?.name || "Gala Hotel"}
            </p>
            {bookingDetails?.branches?.location && (
              <p className="text-gray-400">
                {bookingDetails.branches.location}
              </p>
            )}
            <p className="text-gray-300">
              Room #{bookingDetails?.rooms?.number || "N/A"} &mdash;{" "}
              {bookingDetails?.rooms?.type || "Room"}
            </p>
            {bookingDetails?.rooms?.max_guests && (
              <p className="text-gray-400">
                Capacity: Up to {bookingDetails.rooms.max_guests} guests
              </p>
            )}
          </div>
        </div>

        {/* Stay Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#333] pb-6 mb-6 text-sm">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider">
              Check-in
            </p>
            <p className="font-medium text-white mt-1">
              {formatDisplayDate(bookingDetails?.check_in)}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider">
              Check-out
            </p>
            <p className="font-medium text-white mt-1">
              {formatDisplayDate(bookingDetails?.check_out)}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider">
              Duration
            </p>
            <p className="font-medium text-white mt-1">
              {nights} Night{nights > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Invoice Breakdown */}
        <div className="space-y-2.5 text-sm mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
            Invoice Summary
          </h2>

          <div className="flex justify-between text-gray-300">
            <span>Room Rate (per night)</span>
            <span>Rs. {nightlyRate.toLocaleString("en-PK")}</span>
          </div>

          <div className="flex justify-between text-gray-300">
            <span>
              Room Charges ({nights} night{nights > 1 ? "s" : ""})
            </span>
            <span>Rs. {roomSubtotal.toLocaleString("en-PK")}</span>
          </div>

          {taxAmount > 0 && (
            <div className="flex justify-between text-gray-300">
              <span>Taxes &amp; Service Fees</span>
              <span>
                Rs. {taxAmount.toLocaleString("en-PK", { maximumFractionDigits: 2 })}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-[#333] pt-3 text-base font-bold text-white">
            <span>Total Amount</span>
            <span className="text-emerald-400">
              Rs.{" "}
              {grandTotal.toLocaleString("en-PK", { maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {bookingDetails?.notes && (
          <div className="mb-6 rounded-md border border-[#333] bg-[#161616] p-3 text-sm text-gray-300">
            <span className="font-medium text-gray-200">Notes: </span>
            {bookingDetails.notes}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 print:hidden">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="flex-1 border-[#444] text-white hover:bg-[#2a2a2a]"
          >
            <Printer className="mr-2 h-4 w-4" />
            Print Invoice
          </Button>
          <Button
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={() => router.push("/booking")}
          >
            Explore More Rooms
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/")}
            className="flex-1 border-[#333] text-white hover:bg-[#2a2a2a]"
          >
            Return to Home
          </Button>
        </div>
      </Card>
    </div>
  );
}
