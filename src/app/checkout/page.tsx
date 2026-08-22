"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/cart-store";
import { StripePaymentForm } from "@/components/stripe-payment-form";
import { OrderSummary } from "@/components/order-summary";

export default function CheckoutPage() {
  const { items, totalCents } = useCartStore();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration guard, no cascading render
  useEffect(() => setMounted(true), []);

  const [step, setStep] = useState<"shipping" | "payment">("shipping");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  // Prefill from the signed-in session — guests just leave this blank and type.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing async session data into local form state once, not a render loop
    if (session?.user?.email && !email) setEmail(session.user.email);
    if (session?.user?.name && !name) setName(session.user.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the session arriving, not to the user editing the fields afterward
  }, [session]);
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<{ clientSecret: string; orderId: string } | null>(
    null
  );

  if (!mounted) return null;

  if (items.length === 0 && !payment) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Your cart is empty
        </h1>
        <Link
          href="/search"
          className="mt-6 inline-block rounded bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  async function handleShippingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          shipping: { name, address1, city, state, zip, country: "US" },
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      setPayment({ clientSecret: data.clientSecret, orderId: data.orderId });
      setStep("payment");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">Checkout</h1>

      <div className="mt-4 flex gap-4 text-sm">
        <span className={step === "shipping" ? "font-semibold text-stone-900" : "text-stone-400"}>
          1. Shipping
        </span>
        <span className={step === "payment" ? "font-semibold text-stone-900" : "text-stone-400"}>
          2. Payment
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          {step === "shipping" && (
            <form onSubmit={handleShippingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Full name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Address</label>
                <input
                  type="text"
                  required
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-stone-700">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700">ZIP</label>
                  <input
                    type="text"
                    required
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800 disabled:opacity-50"
              >
                {submitting ? "Loading…" : "Continue to payment"}
              </button>
            </form>
          )}

          {step === "payment" && payment && (
            <StripePaymentForm clientSecret={payment.clientSecret} orderId={payment.orderId} />
          )}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <OrderSummary items={items} totalCents={totalCents()} />
        </div>
      </div>
    </div>
  );
}
