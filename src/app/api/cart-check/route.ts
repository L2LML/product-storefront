import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type CartCheckResult = Record<
  string,
  { exists: boolean; stock: number; priceCents: number | null }
>;

export async function POST(req: NextRequest) {
  const { productIds } = (await req.json()) as { productIds: string[] };

  if (!Array.isArray(productIds) || productIds.length === 0) {
    return NextResponse.json({ items: {} satisfies CartCheckResult });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, stock: true, priceCents: true },
  });

  const byId = new Map(products.map((p) => [p.id, p]));

  const items: CartCheckResult = {};
  for (const id of productIds) {
    const product = byId.get(id);
    items[id] = product
      ? { exists: true, stock: product.stock, priceCents: product.priceCents }
      : { exists: false, stock: 0, priceCents: null };
  }

  return NextResponse.json({ items });
}
