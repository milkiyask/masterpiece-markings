import { pool } from "../src/db.js";

const { products } = await import(new URL("../../src/data/products.js", import.meta.url));

const client = await pool.connect();

try {
  
  await client.query("BEGIN");

  for (const p of products) {
    await client.query(
      `INSERT INTO products
         (etsy_title, name, category, price_cents, description, image, images, options, etsy_url, featured, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
       ON CONFLICT (etsy_title) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         price_cents = EXCLUDED.price_cents,
         description = EXCLUDED.description,
         image = EXCLUDED.image,
         images = EXCLUDED.images,
         options = EXCLUDED.options,
         etsy_url = EXCLUDED.etsy_url,
         featured = EXCLUDED.featured,
         active = true,
         updated_at = now()`,
      [
        p.title,
        p.name,
        p.category,
        Math.round(p.price * 100), 
        p.description,
        p.image,
        p.images,
        JSON.stringify(p.options || []),
        p.etsyUrl,
        Boolean(p.featured),
      ]
    );
  }

  const titles = products.map((p) => p.title);
  const hidden = await client.query(
    "UPDATE products SET active = false, updated_at = now() WHERE active = true AND NOT (etsy_title = ANY($1))",
    [titles]
  );

  await client.query("COMMIT");

  const { rows } = await client.query("SELECT COUNT(*)::int AS count FROM products WHERE active = true");
  console.log(`Saved ${products.length} products. ${rows[0].count} are active in the shop.`);
  if (hidden.rowCount > 0) console.log(`Hid ${hidden.rowCount} products that are no longer listed.`);
} catch (err) {
  await client.query("ROLLBACK");
  console.error("Seeding failed, nothing was changed:", err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}