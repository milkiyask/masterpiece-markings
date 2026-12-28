import { Router } from "express";
import { query } from "../db.js";

const router = Router();

// The order categories appear in on the website
const CATEGORY_ORDER = ["Clothing", "Coffee & Trays", "Wall Art", "Gifts & Accessories"];

// Turn a database row into the same shape the website already uses,
// so the React pages need very few changes.
function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    title: row.etsy_title,
    category: row.category,
    price: row.price_cents / 100, // 2399 -> 23.99
    description: row.description,
    image: row.image,
    images: row.images,
    options: row.options,
    etsyUrl: row.etsy_url,
    featured: row.featured,
  };
}

// GET /api/products -> all active products
// GET /api/products?category=Clothing
// GET /api/products?featured=true
router.get("/", async (req, res, next) => {
  try {
    const conditions = ["active = true"];
    const values = [];

    if (req.query.category) {
      values.push(req.query.category);
      conditions.push(`category = $${values.length}`);
    }
    if (req.query.featured === "true") {
      conditions.push("featured = true");
    }

    const { rows } = await query(
      `SELECT * FROM products WHERE ${conditions.join(" AND ")} ORDER BY id`,
      values
    );
    res.json(rows.map(toProduct));
  } catch (err) {
    next(err); // hand the error to the error handler in index.js
  }
});

// GET /api/products/categories -> ["Clothing", "Coffee & Trays", ...]
// (This must come before "/:id", or Express would treat "categories" as an id.)
router.get("/categories", async (req, res, next) => {
  try {
    // Listed categories come first in this order; any new ones are added after them
    const { rows } = await query(
      `SELECT category FROM products WHERE active = true
       GROUP BY category
       ORDER BY array_position($1::text[], category) NULLS LAST, MIN(id)`,
      [CATEGORY_ORDER]
    );
    res.json(rows.map((r) => r.category));
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "Product id must be a positive whole number" });
    }

    const { rows } = await query("SELECT * FROM products WHERE id = $1 AND active = true", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(toProduct(rows[0]));
  } catch (err) {
    next(err);
  }
});

export default router;
