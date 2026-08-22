import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { auth } from "@/auth";

type CheckoutRequestItem = { productId: string; quantity: number };

export async function POST(req: NextRequest) {
  const session = await auth();
  const body = await req.json();
  const { items, shipping, email } = body as {
    items: CheckoutRequestItem[];
    email: string;
    shipping: {
      name: string;
      address1: string;
      city: string;
      state: string;
      zip: string;
      country: string;
    };
  };

  if (!items?.length) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }
  if (!email || !shipping?.name || !shipping?.address1) {
    return NextResponse.json({ error: "Missing shipping details." }, { status: 400 });
  }

  // Prices always come from the database, never from the client — see Section 26
  // (Fraud Detection Policy) of the brand onboarding map.
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  let totalCents = 0;
  const lineItems: { productId: string; quantity: number; priceCents: number }[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return NextResponse.json({ error: "A product in your cart no longer exists." }, { status: 400 });
    }
    if (item.quantity < 1 || item.quantity > product.stock) {
      return NextResponse.json(
        { error: `Only ${product.stock} of "${product.name}" left in stock.` },
        { status: 400 }
      );
    }
    totalCents += product.priceCents * item.quantity;
    lineItems.push({
      productId: product.id,
      quantity: item.quantity,
      priceCents: product.priceCents,
    });
  }

  const order = await prisma.order.create({
    data: {
      userId: session?.user?.id ?? null,
      guestEmail: email,
      status: "PENDING",
      totalCents,
      shippingName: shipping.name,
      shippingAddress1: shipping.address1,
      shippingCity: shipping.city,
      shippingState: shipping.state,
      shippingZip: shipping.zip,
      shippingCountry: shipping.country || "US",
      items: { create: lineItems },
    },
  });

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalCents,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: { orderId: order.id },
      receipt_email: email,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: paymentIntent.id },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      orderId: order.id,
    });
  } catch (err) {
    // Order stays PENDING in the DB — no charge was created, nothing to reconcile.
    console.error("Stripe PaymentIntent creation failed:", err);
    return NextResponse.json(
      {
        error:
          "Payment couldn't be set up. If you're testing locally, check that STRIPE_SECRET_KEY in .env is a real test key.",
      },
      { status: 502 }
    );
  }
}
