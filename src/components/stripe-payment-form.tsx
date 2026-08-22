"use client";

import { useState } from "react";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

function PayButton({ orderId }: { orderId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError(null);

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/success?order=${orderId}`,
      },
    });

    // Card decline vs. a generic failure get distinct messages per Section 15
    // (Checkout → Confirmation Error States) of the brand onboarding map.
    if (submitError) {
      setError(
        submitError.type === "card_error"
          ? submitError.message ?? "Your card was declined. Try a different card."
          : "Something went wrong confirming payment. Please try again."
      );
      setSubmitting(false);
    }
    // On success, Stripe redirects to return_url automatically.
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <PaymentElement />
      {error && (
        <p className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="mt-6 w-full rounded bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800 disabled:opacity-50"
      >
        {submitting ? "Processing…" : "Pay now"}
      </button>
      <p className="mt-3 text-center text-xs text-stone-400">
        Test mode — use card 4242 4242 4242 4242, any future date, any CVC.
      </p>
    </form>
  );
}

export function StripePaymentForm({
  clientSecret,
  orderId,
}: {
  clientSecret: string;
  orderId: string;
}) {
  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PayButton orderId={orderId} />
    </Elements>
  );
}
