import { createContext, useContext, useEffect, useState } from "react";

// The server's address. Locally it's http://localhost:3001
// On Netlify, set VITE_API_URL to Render server's address (no slash at the end).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const ProductsContext = createContext(null);

// Loads every product once when the site opens, then shares them with all pages.
// (47 products is small, so one request is faster than asking again on every page.)
export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"

  useEffect(() => {
    // Ask for products and categories at the same time
    Promise.all([
      fetch(`${API_URL}/api/products`),
      fetch(`${API_URL}/api/products/categories`),
    ])
      .then(async ([productsRes, categoriesRes]) => {
        if (!productsRes.ok || !categoriesRes.ok) throw new Error("Server error");
        const [productList, categoryList] = await Promise.all([
          productsRes.json(),
          categoriesRes.json(),
        ]);
        setProducts(productList);
        setCategories(["All", ...categoryList]);
        setStatus("ready");
      })
      .catch((err) => {
        console.error("Could not load products:", err);
        setStatus("error");
      });
  }, []); 

  return (
    <ProductsContext.Provider value={{ products, categories, status }}>
      {children}
    </ProductsContext.Provider>
  );
}

// (The comment below hides a harmless warning about exporting a hook from this file.)
// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  const value = useContext(ProductsContext);
  if (!value) throw new Error("useProducts must be used inside <ProductsProvider>");
  return value;
}
