"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { isLowStock } from "@/lib/stock";

type StockInfo = { exists: boolean; stock: number; priceCents: number | null };

export default function CartPage() {
  const { items, setQuantity, removeItem, totalCents } = useCartStore();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration guard, no cascading render
  useEffect(() => setMounted(true), []);

  const [stockInfo, setStockInfo] = useState<Record<string, StockInfo> | null>(null);
  const [checking, setChecking] = useState(false);

  // Re-check live stock whenever the set of items in the cart changes — not
  // on every quantity edit, so this doesn't hammer the API while typing.
  const productIdsKey = items.map((i) => i.productId).sort().join(",");

  useEffect(() => {
    // When the cart is empty, the component renders the "empty cart" branch
    // below instead — stockInfo is never read in that state, so there's
    // nothing to reset here.
    if (!mounted || items.length === 0) return;

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starting a loading flag for the fetch this effect kicks off
    setChecking(true);
    fetch("/api/cart-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds: items.map((i) => i.productId) }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setStockInfo(data.items);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on productIdsKey, not the items array reference
  }, [mounted, productIdsKey]);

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

  const hasBlockingIssue = items.some((item) => {
    const info = stockInfo?.[item.productId];
    if (!info) return false; // still loading — don't block on unknown state
    return !info.exists || info.stock < item.quantity;
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">Your cart</h1>
      {checking && (
        <p className="mt-1 text-xs text-stone-400">Checking availability…</p>
      )}

      <ul className="mt-6 divide-y divide-stone-200">
        {items.map((item) => {
          const info = stockInfo?.[item.productId];
          const unavailable = info && !info.exists;
          const soldOut = info?.exists && info.stock === 0;
          const insufficientStock = info?.exists && info.stock > 0 && info.stock < item.quantity;
          // Enough in stock to cover this cart line, but still worth flagging
          // — informational, doesn't block checkout the way the above do.
          const stockRunningLow =
            info?.exists && !insufficientStock && isLowStock(info.stock);

          return (
            <li key={item.productId} className="flex items-center gap-4 py-4">
              <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded bg-stone-100">
                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="80px" />
              </div>
              <div className="flex-1">
                <Link href={`/products/${item.slug}`} className="text-sm font-medium text-stone-900 hover:underline">
                  {item.name}
                </Link>
                <p className="mt-1 text-sm text-stone-600">{formatPrice(item.priceCents)}</p>

                {unavailable && (
                  <p className="mt-1 text-sm font-medium text-red-700">
                    No longer available — please remove it to check out.
                  </p>
                )}
                {!unavailable && soldOut && (
                  <p className="mt-1 text-sm font-medium text-red-700">
                    Sold out since you added it — please remove it to check out.
                  </p>
                )}
                {!unavailable && !soldOut && insufficientStock && (
                  <p className="mt-1 text-sm font-medium text-amber-700">
                    Only {info!.stock} left — lower the quantity to check out.
                  </p>
                )}
                {!unavailable && !soldOut && stockRunningLow && (
                  <p className="mt-1 text-sm text-amber-700">
                    Only {info!.stock} left in stock
                  </p>
                )}
              </div>
              <input
                type="number"
                min={1}
                max={info?.exists ? info.stock : undefined}
                value={item.quantity}
                disabled={unavailable || soldOut}
                onChange={(e) => setQuantity(item.productId, Number(e.target.value))}
                className="w-16 rounded border border-stone-300 px-2 py-1 text-sm disabled:bg-stone-100 disabled:text-stone-400"
              />
              <p className="w-20 text-right text-sm font-medium text-stone-900">
                {formatPrice(item.priceCents * item.quantity)}
              </p>
              <button
                type="button"
                onClick={() => removeItem(item.productId)}
                className={`text-sm ${
                  unavailable || soldOut
                    ? "font-medium text-red-700 hover:text-red-900"
                    : "text-stone-400 hover:text-stone-700"
                }`}
                aria-label={`Remove ${item.name}`}
              >
                {unavailable || soldOut ? "Remove" : "✕"}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-stone-200 pt-6">
        <p className="text-sm text-stone-600">Shipping and tax calculated at checkout.</p>
        <p className="text-lg font-semibold text-stone-900">{formatPrice(totalCents())}</p>
      </div>

      {hasBlockingIssue ? (
        <div className="mt-6 rounded border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
          Fix the items flagged above before checking out.
        </div>
      ) : (
        <Link
          href="/checkout"
          className="mt-6 block rounded bg-stone-900 px-6 py-3 text-center text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          Checkout
        </Link>
      )}
    </div>
  );
}
