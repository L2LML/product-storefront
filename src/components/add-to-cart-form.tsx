"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/cart-store";
import { isLowStock } from "@/lib/stock";

export function AddToCartForm({
  productId,
  slug,
  name,
  priceCents,
  imageUrl,
  stock,
}: {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (stock <= 0) {
    return (
      <div className="mt-6 rounded border border-stone-300 bg-stone-50 p-4">
        <p className="text-sm font-medium text-stone-800">Out of stock</p>
        <button
          type="button"
          className="mt-2 rounded border border-stone-400 px-4 py-2 text-sm text-stone-700 hover:bg-stone-100"
        >
          Notify me when back
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {isLowStock(stock) && (
        <p className="mb-2 text-sm font-medium text-amber-700">
          Only {stock} left in stock
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-stone-700">
          Qty
          <input
            type="number"
            min={1}
            max={stock}
            value={quantity}
            onChange={(e) =>
              setQuantity(Math.min(stock, Math.max(1, Number(e.target.value))))
            }
            className="w-16 rounded border border-stone-300 px-2 py-1 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            addItem({ productId, slug, name, priceCents, imageUrl }, quantity);
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
          }}
          className="rounded bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          {added ? "Added ✓" : "Add to Cart"}
        </button>
        <button
          type="button"
          onClick={() => {
            addItem({ productId, slug, name, priceCents, imageUrl }, quantity);
            router.push("/cart");
          }}
          className="rounded border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-800 hover:bg-stone-50"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}
