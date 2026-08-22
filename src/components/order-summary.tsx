import Image from "next/image";
import { CartItem } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

export function OrderSummary({
  items,
  totalCents,
}: {
  items: CartItem[];
  totalCents: number;
}) {
  return (
    <div className="rounded border border-stone-200 bg-stone-50 p-5">
      <h2 className="font-serif text-lg font-semibold text-stone-900">
        Order summary
      </h2>

      <ul className="mt-4 space-y-4">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-3">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded bg-stone-100">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-cover"
                sizes="56px"
              />
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-[10px] font-medium text-stone-50">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-stone-800">{item.name}</p>
            </div>
            <p className="text-sm font-medium text-stone-900">
              {formatPrice(item.priceCents * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-1 border-t border-stone-200 pt-4 text-sm">
        <div className="flex justify-between text-stone-600">
          <span>Subtotal</span>
          <span>{formatPrice(totalCents)}</span>
        </div>
        <div className="flex justify-between text-stone-600">
          <span>Shipping</span>
          <span>Calculated next</span>
        </div>
      </div>

      <div className="mt-3 flex justify-between border-t border-stone-200 pt-3 text-base font-semibold text-stone-900">
        <span>Total</span>
        <span>{formatPrice(totalCents)}</span>
      </div>
    </div>
  );
}
