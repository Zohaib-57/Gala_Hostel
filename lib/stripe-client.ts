"use client";

interface CreateCheckoutSessionParams {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guestDetails: any;
  nights?: number;
  totalAmount?: number;
}

export async function createCheckoutSession(
  params: CreateCheckoutSessionParams
): Promise<{ url: string }> {
  const response = await fetch("/api/create-checkout-session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || error.message || "Failed to create checkout session");
  }

  const data = await response.json();
  if (data?.url) {
    window.location.href = data.url;
  }
  return data;
}

interface CreatePaymentIntentParams {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guestDetails: any;
  nights: number;
  totalAmount: number;
}

export async function createPaymentIntent(
  params: CreatePaymentIntentParams
): Promise<{ clientSecret: string; bookingId: string }> {
  const response = await fetch("/api/create-payment-intent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create payment intent");
  }

  return await response.json();
}
