import { Link } from "react-router-dom";
import { products, categories } from "../data/products";
import ProductCard from "../components/ProductCard";

function Home() {
  const featured = products.filter((p) => p.featured);

  // One tile per category, using the first product photo in that category
  const categoryTiles = categories
    .filter((c) => c !== "All")
    .map((c) => {
      const inCategory = products.filter((p) => p.category === c);
      return { name: c, count: inCategory.length, image: inCategory[0]?.image };
    });

  return (
    <>
      {/* Hero: logo and text side by side (stacked on phones) */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="flex flex-col items-center gap-10 text-center md:flex-row md:gap-14 md:text-left">
          <img
            src="/logo.png"
            alt="Masterpiece Markings"
            className="h-40 w-40 shrink-0 rounded-full bg-white p-3 shadow-xl md:h-56 md:w-56"
          />
          <div>
            <h1 className="font-display text-4xl font-bold leading-tight text-forest md:text-6xl">
              Ethiopian Culture and Craft
            </h1>
            <p className="mt-5 max-w-lg text-lg text-ink/70">
              Traditional pieces for holidays, weddings and every day.
            </p>
            <Link
              to="/shop"
              className="mt-8 inline-block rounded-full bg-forest px-8 py-3 font-semibold text-cream shadow-lg shadow-forest/20 transition hover:bg-forest-light"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="font-display text-3xl font-bold text-forest">
          Shop by Category
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categoryTiles.map((tile) => (
            <Link
              key={tile.name}
              to={`/shop?category=${encodeURIComponent(tile.name)}`}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-forest"
            >
              {tile.image && (
                <img
                  src={tile.image}
                  alt=""
                  className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                />
              )}
              {/* Dark fade at the bottom so the text is readable on any photo */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 p-4 text-cream">
                <p className="font-display text-lg font-bold leading-tight">
                  {tile.name}
                </p>
                <p className="text-xs text-cream/80">{tile.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold text-forest">
            Featured
          </h2>
          <Link
            to="/shop"
            className="text-sm font-semibold text-forest hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}

export default Home;
