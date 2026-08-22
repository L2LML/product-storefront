"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useCartStore } from "@/lib/cart-store";

export function SiteHeader() {
  const totalQuantity = useCartStore((s) => s.totalQuantity());
  const { data: session, status } = useSession();
  // Avoid hydration mismatch: the persisted cart count only exists client-side.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration guard, no cascading render
  useEffect(() => setMounted(true), []);

  return (
    <header className="border-b border-stone-200 bg-stone-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-serif text-xl font-bold tracking-tight text-stone-900">
          Product.
        </Link>
        <nav className="flex items-center gap-6 text-sm text-stone-700">
          <Link href="/search" className="hover:text-stone-950">
            Shop
          </Link>

          {mounted && status === "authenticated" ? (
            <div className="flex items-center gap-4">
              <Link href="/account" className="hover:text-stone-950">
                {session.user?.name || session.user?.email}
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-stone-500 hover:text-stone-900"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link href="/sign-in" className="hover:text-stone-950">
              Sign in
            </Link>
          )}

          <Link href="/cart" className="relative hover:text-stone-950">
            Cart
            {mounted && totalQuantity > 0 && (
              <span className="absolute -right-3 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-amber-800 text-[10px] font-medium text-amber-50">
                {totalQuantity}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
