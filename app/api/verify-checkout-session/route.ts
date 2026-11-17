import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  const bookingId = searchParams.get("booking_id");
  if (!sessionId || !bookingId) {
    return NextResponse.json({ error: "Missing checkout session or booking ID" }, { status: 400 });
  }
  const secret = process.env.STRIPE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !url || !serviceKey) {
    return NextResponse.json({ error: "Payment verification is not configured" }, { status: 500 });
  }
  const stripe = new Stripe(secret);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.bookingId !== bookingId || session.payment_status !== "paid") {
      return NextResponse.json({ error: "Payment has not been verified" }, { status: 409 });
    }
    const { data: booking, error } = await admin.from("bookings")
      .update({ payment_status: "paid" })
      .eq("id", bookingId)
      .select("id, payment_status, total_amount, check_in, check_out, room_id")
      .maybeSingle();
    if (error || !booking) return NextResponse.json({ error: "Booking not found or could not be updated" }, { status: 404 });
    return NextResponse.json({ verified: true, booking });
  } catch (error) {
    console.error("Stripe session verification failed:", error);
    return NextResponse.json({ error: "Unable to verify payment session" }, { status: 400 });
  }
}
