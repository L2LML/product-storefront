import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { AddToCartForm } from "@/components/add-to-cart-form";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
          />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
            {product.category.name}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900">
            {product.name}
          </h1>
          <p className="mt-3 text-xl text-stone-800">
            {formatPrice(product.priceCents)}
          </p>
          <p className="mt-6 max-w-prose text-stone-600">{product.description}</p>

          <AddToCartForm
            productId={product.id}
            slug={product.slug}
            name={product.name}
            priceCents={product.priceCents}
            imageUrl={product.imageUrl}
            stock={product.stock}
          />

          <div className="mt-8 space-y-1 border-t border-stone-200 pt-6 text-sm text-stone-500">
            <p>Free returns within 30 days.</p>
            <p>Gift receipt available at checkout — no price shown.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
