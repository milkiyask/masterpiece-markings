import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { products } from "../data/products";
import { useCart } from "../context/CartContext";

function ProductPage() {
  const { id } = useParams(); // the number from the URL, e.g. /product/2 -> "2"
  const product = products.find((p) => p.id === Number(id));

  // Use the list of photos if there is one, otherwise just the main photo
  const images = product?.images?.length ? product.images : [product?.image];
  const [selected, setSelected] = useState(0);
  const [choices, setChoices] = useState({}); // e.g. { Color: "Black", Size: "L" }
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  // Start at the top of the page when it opens
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  function handleAddToCart() {
    // Every option (Color, Size...) must be chosen before adding
    const missing = (product.options || []).filter((o) => !choices[o.name]);
    if (missing.length > 0) {
      setError(`Please select: ${missing.map((o) => o.name).join(", ")}`);
      return;
    }
    addItem(product, choices, quantity);
    setError("");
    setAdded(true);
    setTimeout(() => setAdded(false), 2500); // hide the "Added" message after 2.5 seconds
  }

  const selectClass =
    "mt-2 w-full cursor-pointer rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

  if (!product) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-forest">Product not found</h1>
        <Link to="/shop" className="mt-6 inline-block text-forest underline">
          Back to shop
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <Link to="/shop" className="text-sm font-medium text-ink/60 hover:text-forest">
        ← Back to shop
      </Link>

      <div className="mt-6 grid gap-12 md:grid-cols-2">
        {/* Photos */}
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
            {images[selected] ? (
              <img
                src={images[selected]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="pattern h-full w-full" />
            )}
          </div>

          {/* Thumbnails, only shown when there is more than one photo */}
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {images.map((img, index) => (
                <button
                  key={img}
                  onClick={() => setSelected(index)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white ring-2 transition ${
                    selected === index ? "ring-forest" : "ring-transparent hover:ring-forest/30"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-ember">
            {product.category}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-forest">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-ink">${product.price.toFixed(2)}</p>
          <p className="mt-6 max-h-72 overflow-y-auto whitespace-pre-line pr-2 leading-relaxed text-ink/70">
            {product.description}
          </p>

          {/* One dropdown for each option the product has (Color, Size, Design...) */}
          {product.options?.length > 0 && (
            <div className="mt-8 space-y-5">
              {product.options.map((option) => (
                <label key={option.name} className="block">
                  <span className="text-sm font-semibold text-ink">{option.name}</span>
                  <select
                    value={choices[option.name] || ""}
                    onChange={(e) => {
                      setChoices({ ...choices, [option.name]: e.target.value });
                      setError("");
                    }}
                    className={selectClass}
                  >
                    <option value="">Select an option</option>
                    {option.values.map((value) => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}

          {/* Quantity */}
          <div className="mt-6">
            <span className="text-sm font-semibold text-ink">Quantity</span>
            <div className="mt-2 flex w-fit items-center rounded-full bg-white ring-1 ring-ink/20">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="h-11 w-11 rounded-full text-xl text-ink/70 hover:bg-sand"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-10 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="h-11 w-11 rounded-full text-xl text-ink/70 hover:bg-sand"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="mt-8 w-full rounded-full bg-forest py-4 font-semibold text-cream transition hover:bg-forest-light"
          >
            {added ? "✓ Added to Cart" : "Add to Cart"}
          </button>

          {error && <p className="mt-3 text-center text-sm font-medium text-ember">{error}</p>}
          {added && (
            <p className="mt-3 text-center text-sm text-ink/70">
              <Link to="/cart" className="font-semibold text-forest underline">
                View cart
              </Link>{" "}
              or keep shopping.
            </p>
          )}

          <a
            href={product.etsyUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 block rounded-full border border-forest py-3 text-center text-sm font-semibold text-forest transition hover:bg-forest hover:text-cream"
          >
            Or buy on Etsy
          </a>
        </div>
      </div>
    </section>
  );
}

export default ProductPage;
