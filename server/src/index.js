import express from "express";
import cors from "cors";
import productsRouter from "./routes/products.js";
import { query } from "./db.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Which websites may call this server. Set CLIENT_URL in .env (comma-separated for more than one),
// e.g. CLIENT_URL=http://localhost:5173,https://masterpiecemarkings.netlify.app
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json()); // lets routes read JSON sent by the website (needed for checkout later)

// Quick check that the server and database are both working
app.get("/api/health", async (req, res) => {
  try {
    await query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(500).json({ status: "error", database: "not connected" });
  }
});

app.use("/api/products", productsRouter);

// Any other address: 404
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// If a route crashes, log the details for you but send customers a simple message
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
