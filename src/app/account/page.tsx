import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function AccountPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id, status: "PAID" },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">
        {session.user.name ? `Hi, ${session.user.name}` : "Account"}
      </h1>
      <p className="mt-1 text-sm text-stone-500">{session.user.email}</p>

      <h2 className="mt-8 text-sm font-medium uppercase tracking-wide text-stone-500">
        Order history
      </h2>

      {orders.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">
          No orders yet.{" "}
          <Link href="/search" className="underline">
            Start shopping
          </Link>
          .
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded border border-stone-200 p-4">
              <div className="flex justify-between text-sm">
                <span className="font-mono text-stone-500">{order.id}</span>
                <span className="text-stone-500">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-stone-700">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.product.name} × {item.quantity}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-right text-sm font-semibold text-stone-900">
                {formatPrice(order.totalCents)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
