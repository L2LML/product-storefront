"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";

type OrderSummary = {
  id: string;
  totalCents: number;
  createdAt: string;
  items: { id: string; quantity: number; product: { name: string } }[];
};

export default function AccountPage() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/orders?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    setOrders(data.orders ?? []);
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">Account</h1>
      <p className="mt-2 text-sm text-stone-600">
        This MVP looks up orders by email — no password required. Full account
        creation and saved payment methods are a later phase (see the map,
        Section 09).
      </p>

      <form onSubmit={handleLookup} className="mt-6 flex gap-2">
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border border-stone-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          {loading ? "Looking…" : "Find orders"}
        </button>
      </form>

      {orders && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-stone-500">No orders found for that email.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="rounded border border-stone-200 p-4">
                <div className="flex justify-between text-sm">
                  <span className="font-mono text-stone-500">{order.id}</span>
                  <span className="text-stone-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-stone-700">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.product.name} × {item.quantity}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-right text-sm font-semibold text-stone-900">
                  {formatPrice(order.totalCents)}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
