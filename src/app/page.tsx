import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    take: 4,
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      {/* Hero — the seasonal art slot from the map's Section 20 would live here later.
          For the MVP it's a plain, honest hero: no gate, "Shop now" always reachable. */}
      <section className="border-b border-stone-200 bg-stone-100">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
            Field-built goods
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            Product.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-stone-600">
            Sturdy outerwear, bags built to age well, and a few things worth
            keeping around the house — plus a shelf of first gifts for
            whoever just arrived.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              href="/search"
              className="rounded bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800"
            >
              Shop now
            </Link>
            <Link
              href="/search?category=first-gifts"
              className="rounded border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-800 hover:bg-stone-50"
            >
              First gifts
            </Link>
          </div>
        </div>
      </section>

      {/* Curated rail */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold text-stone-900">
            New this season
          </h2>
          <Link href="/search" className="text-sm text-stone-600 hover:text-stone-900">
            View all →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trust signals */}
      <section className="border-t border-stone-200 bg-stone-50">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 py-10 text-sm text-stone-600 sm:grid-cols-3">
          <div>
            <p className="font-medium text-stone-900">Free returns, 30 days</p>
            <p className="mt-1">No questions, no restocking fee.</p>
          </div>
          <div>
            <p className="font-medium text-stone-900">Gift-ready</p>
            <p className="mt-1">Price-free packing slip on request at checkout.</p>
          </div>
          <div>
            <p className="font-medium text-stone-900">Secure checkout</p>
            <p className="mt-1">Card payments processed by Stripe.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
