import { Link } from "react-router-dom";

function ProductCard({ product }) {
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest/5 transition hover:-translate-y-1 hover:shadow-xl">
      {/* Clicking the photo or name opens the product page */}
      <Link to={`/product/${product.id}`}>
        <div className="relative aspect-square overflow-hidden">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            // Placeholder until you add a real photo
            <div className="pattern flex h-full w-full items-center justify-center">
              <span className="font-display text-2xl text-forest/40">
                {product.name}
              </span>
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-3 py-1 text-xs font-medium text-forest">
            {product.category}
          </span>
        </div>
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/product/${product.id}`}>
            <h3 className="line-clamp-2 font-display text-lg font-bold text-ink hover:text-forest">
              {product.name}
            </h3>
          </Link>
          <p className="font-semibold text-ember">
            ${product.price.toFixed(2)}
          </p>
        </div>
        <Link
          to={`/product/${product.id}`}
          className="mt-5 block rounded-full border border-forest py-2 text-center text-sm font-semibold text-forest transition hover:bg-forest hover:text-cream"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

export default ProductCard;
