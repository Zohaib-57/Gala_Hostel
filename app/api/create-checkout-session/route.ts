import { supabase } from "@/lib/supabase-server";
import { NextResponse } from "next/server";
import Stripe from "stripe";

// PKR → USD conversion rate (fixed for FYP)
const PKR_TO_USD = 278;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { roomId, checkIn, checkOut, guestDetails } = body;

    if (!roomId || !checkIn || !checkOut || !guestDetails?.guestId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const checkInDate = new Date(`${checkIn}T00:00:00Z`);
    const checkOutDate = new Date(`${checkOut}T00:00:00Z`);
    if (
      Number.isNaN(checkInDate.getTime()) ||
      Number.isNaN(checkOutDate.getTime()) ||
      checkOutDate <= checkInDate
    ) {
      return NextResponse.json(
        { error: "Check-out must be after check-in" },
        { status: 400 }
      );
    }
    const nights = Math.round(
      (checkOutDate.getTime() - checkInDate.getTime()) / 86400000
    );
    if (nights < 1 || nights > 365) {
      return NextResponse.json(
        { error: "Invalid stay duration" },
        { status: 400 }
      );
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json(
        { error: "Stripe secret key is not configured" },
        { status: 500 }
      );
    }
    const stripe = new Stripe(stripeKey, {
      apiVersion: "2022-11-15" as any,
    });

    /* -----------------------------
       Fetch Room
    ------------------------------ */
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("*")
      .eq("id", roomId)
      .single();

    if (roomError || !room) {
      console.error("Room fetch error:", roomError);
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    const { data: guest, error: guestError } = await supabase
      .from("guests").select("id").eq("id", guestDetails.guestId).maybeSingle();
    if (guestError || !guest) {
      return NextResponse.json({ error: "Guest record not found" }, { status: 400 });
    }

    // Application-level availability check. A PostgreSQL exclusion constraint
    // or transactional booking RPC is still required to close concurrent races.
    const { data: conflicts, error: conflictError } = await supabase
      .from("bookings").select("id")
      .eq("room_id", roomId)
      .neq("payment_status", "cancelled")
      .lt("check_in", checkOut)
      .gt("check_out", checkIn);
    if (conflictError) {
      console.error("Availability check failed:", conflictError);
      return NextResponse.json({ error: "Could not verify room availability" }, { status: 500 });
    }
    if (conflicts?.length) {
      return NextResponse.json({ error: "Room is not available for these dates" }, { status: 409 });
    }

    /* -----------------------------
       Price Calculation (PKR)
       NOTE: room.price is PKR
    ------------------------------ */
    const baseAmountPKR = Number(room.price) * Number(nights);
    const taxAmountPKR = baseAmountPKR * 0.1; // 10% tax
    const grandTotalPKR = baseAmountPKR + taxAmountPKR;

    /* -----------------------------
       Convert PKR → USD for Stripe
    ------------------------------ */
    const grandTotalUSD = grandTotalPKR / PKR_TO_USD;

    /* -----------------------------
       Create Booking (store PKR)
    ------------------------------ */
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .insert({
        guest_id: guestDetails.guestId,
        room_id: roomId,
        branch_id: room.branch_id,
        check_in: checkIn,
        check_out: checkOut,
        payment_status: "pending",
        total_amount: grandTotalPKR, // ✅ PKR stored
        notes: guestDetails.specialRequests || null,
      })
      .select()
      .single();

    if (bookingError || !booking) {
      console.error("Booking error:", bookingError);
      return NextResponse.json(
        { error: "Failed to create booking" },
        { status: 500 }
      );
    }

    /* -----------------------------
       Stripe Checkout Session
    ------------------------------ */
    const formattedCheckIn = checkInDate.toISOString().slice(0, 10);
    const formattedCheckOut = checkOutDate.toISOString().slice(0, 10);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${room.type.charAt(0).toUpperCase()}${room.type.slice(
                1
              )} Room`,
              description: `${nights} night stay from ${formattedCheckIn} to ${formattedCheckOut}`,
            },
            unit_amount: Math.round(grandTotalUSD * 100), // ✅ USD cents
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}&booking_id=${booking.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking/cancel?booking_id=${booking.id}`,
      metadata: {
        bookingId: booking.id,
        roomId: roomId,
        guestId: guestDetails.guestId,
        nights: nights.toString(),
        totalPKR: Math.round(grandTotalPKR).toString(),
        chargedUSD: grandTotalUSD.toFixed(2),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session: " + error.message },
      { status: 500 }
    );
  }
}
