---
name: ShoppingCartProvider
tier: intermediate
topics: context, provider, custom hook
order: 410
---
Cart state in context. `ProductList`, `CartBadge` and `CartSummary` on the page already call `useCart()`. Write `CartProvider` and `useCart`.

- Cart: `lines` (`{ productId, qty }[]`, in the order first added), `count`, `add(id)`, `setQty(id, qty)` (0 or less removes), `remove(id)`, `clear()`.
- `useCart` outside the provider throws a clear error.
