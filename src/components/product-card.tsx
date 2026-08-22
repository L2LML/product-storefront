import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/format";
import { isLowStock } from "@/lib/stock";

export type ProductCardData = {
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
        {product.stock <= 0 && (
          <span className="absolute left-2 top-2 rounded bg-stone-900/85 px-2 py-1 text-xs font-medium text-stone-50">
            Notify me
          </span>
        )}
        {isLowStock(product.stock) && (
          <span className="absolute left-2 top-2 rounded bg-amber-800/90 px-2 py-1 text-xs font-medium text-amber-50">
            Only {product.stock} left
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium text-stone-900">{product.name}</h3>
        <p className="mt-1 text-sm text-stone-600">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
