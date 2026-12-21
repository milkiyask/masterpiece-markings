import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const { items, count, subtotal, updateQuantity, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-bold text-forest">Your cart is empty</h1>
        <p className="mt-4 text-ink/60">Find something you love in the shop.</p>
        <Link
          to="/shop"
          className="mt-8 inline-block rounded-full bg-forest px-8 py-3 font-semibold text-cream transition hover:bg-forest-light"
        >
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-4xl font-bold text-forest">Your Cart</h1>
      <p className="mt-2 text-ink/60">
        {count} {count === 1 ? "item" : "items"}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        
        <ul className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-forest/5"
            >
              <Link to={`/product/${item.productId}`} className="shrink-0">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-24 w-24 rounded-xl object-cover" />
                ) : (
                  <div className="pattern h-24 w-24 rounded-xl" />
                )}
              </Link>

              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/product/${item.productId}`}
                      className="font-display font-bold text-ink hover:text-forest"
                    >
                      {item.name}
                    </Link>
                    {/* Chosen options, e.g. "Color: Black · Size: L" */}
                    {Object.keys(item.options).length > 0 && (
                      <p className="mt-1 text-sm text-ink/60">
                        {Object.entries(item.options)
                          .map(([name, value]) => `${name}: ${value}`)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                  <p className="font-semibold text-ink">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3">
                  {/* Quantity buttons */}
                  <div className="flex items-center rounded-full ring-1 ring-ink/15">
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="h-8 w-8 rounded-full text-lg text-ink/70 hover:bg-sand"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="h-8 w-8 rounded-full text-lg text-ink/70 hover:bg-sand"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.key)}
                    className="text-sm text-ink/50 underline hover:text-ember"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Order summary */}
        <aside className="h-fit rounded-2xl bg-sand p-6">
          <h2 className="font-display text-xl font-bold text-forest">Order Summary</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/70">Subtotal</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/70">Shipping & tax</span>
              <span className="text-ink/60">Calculated at checkout</span>
            </div>
          </div>
          <div className="mt-5 flex justify-between border-t border-ink/10 pt-4 text-lg font-bold">
            <span>Total</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>

          {/* Checkout gets connected to Stripe in the next step */}
          <button
            disabled
            className="mt-6 w-full cursor-not-allowed rounded-full bg-forest/40 py-3 font-semibold text-cream"
          >
            Checkout — Coming Soon
          </button>
          <Link
            to="/shop"
            className="mt-4 block text-center text-sm font-medium text-forest hover:underline"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
