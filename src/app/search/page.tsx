import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";

type SearchParams = Promise<{ q?: string; category?: string }>;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, category } = await searchParams;

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { name: { contains: q } },
                  { description: { contains: q } },
                ],
              }
            : {},
          category ? { category: { slug: category } } : {},
        ],
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">
        {category
          ? categories.find((c) => c.slug === category)?.name ?? "Shop"
          : "Shop"}
      </h1>

      <form className="mt-4 flex gap-2" action="/search" method="get">
        {category && <input type="hidden" name="category" value={category} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search products…"
          className="w-full max-w-sm rounded border border-stone-300 px-3 py-2 text-sm focus:border-stone-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          Search
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/search"
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            !category
              ? "border-stone-900 bg-stone-900 text-stone-50"
              : "border-stone-300 text-stone-700 hover:bg-stone-100"
          }`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/search?category=${c.slug}`}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              category === c.slug
                ? "border-stone-900 bg-stone-900 text-stone-50"
                : "border-stone-300 text-stone-700 hover:bg-stone-100"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-stone-700">
            Nothing matched{q ? ` "${q}"` : " that search"}.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Suggestion capture would live here per the map — flagging this as
            demand signal rather than a dead end.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
