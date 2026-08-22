import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.account.deleteMany();

  const categories = await Promise.all([
    prisma.category.create({ data: { slug: "outerwear", name: "Outerwear" } }),
    prisma.category.create({ data: { slug: "bags", name: "Bags" } }),
    prisma.category.create({ data: { slug: "home", name: "Home" } }),
    prisma.category.create({ data: { slug: "first-gifts", name: "First Gifts" } }),
  ]);

  const [outerwear, bags, home, firstGifts] = categories;

  await prisma.product.createMany({
    data: [
      {
        slug: "canvas-field-jacket",
        name: "Canvas Field Jacket",
        description:
          "A heavyweight waxed-canvas jacket built for weather, not just for looking like it. Corduroy collar, brass hardware, a cut that layers.",
        priceCents: 24800,
        imageUrl:
          "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop",
        stock: 18,
        categoryId: outerwear.id,
      },
      {
        slug: "wool-trail-poncho",
        name: "Wool Trail Poncho",
        description:
          "Boiled wool, a single seam, and enough room to move. Made for the walk between the car and the trailhead.",
        priceCents: 16800,
        imageUrl:
          "https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=800&auto=format&fit=crop",
        stock: 9,
        categoryId: outerwear.id,
      },
      {
        slug: "waxed-canvas-tote",
        name: "Waxed Canvas Field Tote",
        description:
          "A tote that gets better with use — waxed canvas, leather straps, a bottom that won't sag under a week of groceries.",
        priceCents: 8800,
        imageUrl:
          "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop",
        stock: 34,
        categoryId: bags.id,
      },
      {
        slug: "leather-weekender",
        name: "Leather Weekender Bag",
        description:
          "Full-grain leather, brass buckles, room for two nights away. Ages into something better every trip.",
        priceCents: 32000,
        imageUrl:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
        stock: 12,
        categoryId: bags.id,
      },
      {
        slug: "enamel-camp-mug-set",
        name: "Enamel Camp Mug Set",
        description:
          "Four enamel mugs, four colors, one chip-resistant rim. Dishwasher safe, campfire proof.",
        priceCents: 4200,
        imageUrl:
          "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop",
        stock: 60,
        categoryId: home.id,
      },
      {
        slug: "wool-throw-blanket",
        name: "Wool Throw Blanket",
        description:
          "A dense wool weave in a heritage plaid, wide enough for the whole couch and warm enough to matter.",
        priceCents: 12800,
        imageUrl: "https://picsum.photos/seed/wool-throw-blanket/800/800",
        stock: 22,
        categoryId: home.id,
      },
      {
        slug: "first-adventure-onesie",
        name: "First Adventure Onesie",
        description:
          "Organic cotton, snap closures, a small embroidered compass on the chest. Sized for the first six months out.",
        priceCents: 3400,
        imageUrl:
          "https://images.unsplash.com/photo-1522771930-78848d9293e8?q=80&w=800&auto=format&fit=crop",
        stock: 40,
        categoryId: firstGifts.id,
      },
      {
        slug: "keepsake-wooden-rattle",
        name: "Keepsake Wooden Rattle",
        description:
          "Hand-turned maple, no small parts, finished with food-safe oil. The kind of first toy that gets kept, not tossed.",
        priceCents: 2800,
        imageUrl: "https://picsum.photos/seed/keepsake-wooden-rattle/800/800",
        stock: 55,
        categoryId: firstGifts.id,
      },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
