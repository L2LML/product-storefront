"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, setQuantity, removeItem, totalCents } = useCartStore();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration guard, no cascading render
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (items.length === 0) {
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

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">Your cart</h1>

      <ul className="mt-6 divide-y divide-stone-200">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-4 py-4">
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded bg-stone-100">
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="80px" />
            </div>
            <div className="flex-1">
              <Link href={`/products/${item.slug}`} className="text-sm font-medium text-stone-900 hover:underline">
                {item.name}
              </Link>
              <p className="mt-1 text-sm text-stone-600">{formatPrice(item.priceCents)}</p>
            </div>
            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) => setQuantity(item.productId, Number(e.target.value))}
              className="w-16 rounded border border-stone-300 px-2 py-1 text-sm"
            />
            <p className="w-20 text-right text-sm font-medium text-stone-900">
              {formatPrice(item.priceCents * item.quantity)}
            </p>
            <button
              type="button"
              onClick={() => removeItem(item.productId)}
              className="text-sm text-stone-400 hover:text-stone-700"
              aria-label={`Remove ${item.name}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-stone-200 pt-6">
        <p className="text-sm text-stone-600">Shipping and tax calculated at checkout.</p>
        <p className="text-lg font-semibold text-stone-900">{formatPrice(totalCents())}</p>
      </div>

      <Link
        href="/checkout"
        className="mt-6 block rounded bg-stone-900 px-6 py-3 text-center text-sm font-medium text-stone-50 hover:bg-stone-800"
      >
        Checkout
      </Link>
    </div>
  );
}
