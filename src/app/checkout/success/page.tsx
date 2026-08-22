import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/format";
import { ClearCartOnMount } from "@/components/clear-cart-on-mount";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; payment_intent?: string }>;
}) {
  const { order: orderId } = await searchParams;

  if (!orderId) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          No order found
        </h1>
        <Link href="/" className="mt-6 inline-block text-stone-700 underline">
          Back to shop
        </Link>
      </div>
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } } },
  });

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          No order found
        </h1>
        <Link href="/" className="mt-6 inline-block text-stone-700 underline">
          Back to shop
        </Link>
      </div>
    );
  }

  // Reconcile against Stripe rather than trusting the redirect alone.
  if (order.status === "PENDING" && order.stripePaymentIntentId) {
    const intent = await stripe.paymentIntents.retrieve(order.stripePaymentIntentId);
    if (intent.status === "succeeded") {
      await prisma.order.update({ where: { id: order.id }, data: { status: "PAID" } });
      order.status = "PAID";
    } else if (intent.status === "canceled" || intent.status === "requires_payment_method") {
      await prisma.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
      order.status = "FAILED";
    }
  }

  if (order.status === "FAILED") {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Payment didn&apos;t go through
        </h1>
        <p className="mt-2 text-stone-600">
          Your order wasn&apos;t charged. You can try again with a different card.
        </p>
        <Link
          href="/checkout"
          className="mt-6 inline-block rounded bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          Try again
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      {order.status === "PAID" && <ClearCartOnMount />}
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
          Order confirmed
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900">
          Thank you, {order.shippingName.split(" ")[0]}.
        </h1>
        <p className="mt-2 text-stone-600">
          Order <span className="font-mono">{order.id}</span> is on its way to being packed.
        </p>
      </div>

      <div className="mt-10 rounded border border-stone-200 bg-stone-50 p-6">
        <ul className="divide-y divide-stone-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between py-2 text-sm">
              <span className="text-stone-700">
                {item.product.name} × {item.quantity}
              </span>
              <span className="text-stone-900">
                {formatPrice(item.priceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-stone-200 pt-3 text-sm font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.totalCents)}</span>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/search" className="text-sm text-stone-700 underline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
