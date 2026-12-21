import { createContext, useContext, useEffect, useState } from "react";

// Context lets every component (Navbar, ProductPage, Cart page...) share the same cart
const CartContext = createContext(null);

const STORAGE_KEY = "mm-cart";

// Read the saved cart from the browser. If anything goes wrong, start with an empty cart.
function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

// Each cart line is one product with one set of options,
// so a Black/L shirt and a White/M shirt are separate lines.
function lineKey(productId, options) {
  return `${productId}-${JSON.stringify(options)}`;
}

export function CartProvider({ children }) {
  // Passing a function to useState runs it only once, when the app first loads
  const [items, setItems] = useState(loadCart);

  // Save the cart every time it changes, so it survives refreshes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be blocked (e.g. private browsing). The cart still works until refresh.
    }
  }, [items]);

  function addItem(product, options, quantity = 1) {
    const key = lineKey(product.id, options);
    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        // Same product with the same options: just increase the quantity
        return current.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...current,
        {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          options,
          quantity,
        },
      ];
    });
  }

  function updateQuantity(key, quantity) {
    if (quantity < 1) return removeItem(key);
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  }

  function removeItem(key) {
    setItems((current) => current.filter((item) => item.key !== key));
  }

  function clearCart() {
    setItems([]);
  }

  // Values calculated from the items, no extra state needed
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, count, subtotal, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Any component can call useCart() to read or change the cart.
// (The comment below hides a harmless warning about exporting a hook from this file.)
// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}