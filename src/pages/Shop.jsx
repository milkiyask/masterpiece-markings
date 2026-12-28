import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import LoadingState from "../components/LoadingState";
import ProductCard from "../components/ProductCard";

function Shop() {
  const { products, categories, status } = useProducts();
  // The category lives in the URL (/shop?category=Clothing) so links can open a category directly
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";

  function setCategory(c) {
    setSearchParams(c === "All" ? {} : { category: c });
  }

  const [search, setSearch] = useState("");

  const shown = products.filter((p) => {
    const matchesCategory = category === "All" || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-ember">The Collection</p>
      <h1 className="mt-2 font-display text-5xl font-bold text-forest">Shop</h1>

      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                category === c
                  ? "bg-forest text-cream"
                  : "bg-white text-ink/70 ring-1 ring-forest/10 hover:ring-forest/40"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full rounded-full bg-white px-5 py-2.5 text-sm ring-1 ring-forest/10 outline-none focus:ring-2 focus:ring-forest md:w-72"
        />
      </div>

      {/* Grid */}
      {status !== "ready" ? (
        <LoadingState status={status} />
      ) : shown.length > 0 ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-center text-ink/60">No products match your search.</p>
      )}
    </section>
  );
}

export default Shop;
