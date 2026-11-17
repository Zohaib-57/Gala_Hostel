import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });

  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!stripeSecret || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Webhook is not configured" }, { status: 500 });
  }
  const stripe = new Stripe(stripeSecret);
  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;
    if (!bookingId || session.payment_status !== "paid") {
      return NextResponse.json({ received: true, ignored: true });
    }
    const { error } = await admin.from("bookings")
      .update({ payment_status: "paid" })
      .eq("id", bookingId);
    if (error) {
      console.error("Could not update paid booking:", error);
      return NextResponse.json({ error: "Booking payment update failed" }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}
