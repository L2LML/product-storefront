// Below this, we tell the customer how many are left. Above it, we don't —
// "58 left" isn't useful information, it's just noise (or manufactured urgency).
export const LOW_STOCK_THRESHOLD = 10;

export function isLowStock(stock: number): boolean {
  return stock > 0 && stock <= LOW_STOCK_THRESHOLD;
}
