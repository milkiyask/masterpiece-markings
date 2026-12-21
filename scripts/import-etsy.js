// Converts Etsy's "Currently for Sale Listings" CSV into src/data/products.js
//
// Usage (from the project folder):
//   node scripts/import-etsy.js EtsyListingsDownload.csv
//
// Optional: if you also have Etsy listing links (from the browser console snippet),
// save them as etsy-links.json in the project folder and they will be matched by title.

import fs from "node:fs";
import path from "node:path";

const SHOP_NAME = "MasterpieceMarkings";

// Products whose title contains any of these words show on the home page
const FEATURED = ["Tikur Sew Hoodie", "Rekebot & Tray Set", "Lion of Judah T-Shirt"];

// The first category whose keywords match the title wins, so order matters
const CATEGORY_RULES = [
  ["Clothing", ["t-shirt", "tee", "hoodie", "sweatshirt", "hat", "necktie"]],
  ["Coffee & Trays", ["rekebot", "tray", "mug", "coaster", "placemat"]],
  ["Wall Art", ["poster", "wall art", "icon", "metal"]],
  ["Gifts & Accessories", [""]], // everything else
];


// Splits CSV text into rows of fields. Handles quoted fields that contain
// commas, line breaks and doubled quotes ("") like Etsy's descriptions do.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  // Turn each row into an object using the header row: { TITLE: "...", PRICE: "..." }
  const [header, ...data] = rows;
  return data.map((cells) =>
    Object.fromEntries(header.map((name, i) => [name.trim(), (cells[i] ?? "").trim()]))
  );
}

// Etsy titles are long for search ("Ethiopia Graphic Tee: Amharic Font ...").
// Keep the first part before " | ", " – ", " - " or ":" for a clean display name.
function shortName(title) {
  let name = title.split(/\s[|–—-]\s|\s?:\s/)[0];
  const beforeComma = name.split(",")[0];
  if (beforeComma.split(" ").length >= 3) name = beforeComma;
  return name.replace(/\s*\(.*?\)\s*$/, "").trim();
}

function categoryFor(title) {
  const lower = title.toLowerCase();
  return CATEGORY_RULES.find(([, words]) => words.some((w) => lower.includes(w)))[0];
}

// Fixes common typos in option values, e.g. "Desing 02" -> "Design 02"
function cleanValue(value) {
  return value.replace(/^Desing\b/i, "Design").replace(/Custome\b/, "Custom").trim();
}

// Turns labels like "Please Select Size" or "Primary color" into "Size" / "Color"
function cleanLabel(label) {
  const cleaned = label.replace(/^(please\s+)?(select|pick|choose)\s+/i, "").replace(/^primary\s+/i, "");
  const singular = cleaned.replace(/^(colors|sizes)$/i, (word) => word.slice(0, -1)); // "Sizes" -> "Size"
  return singular.charAt(0).toUpperCase() + singular.slice(1);
}

function optionsFor(row) {
  const options = [];
  for (const n of [1, 2]) {
    const name = row[`VARIATION ${n} NAME`];
    const values = (row[`VARIATION ${n} VALUES`] || "")
      .split(",")
      .map(cleanValue)
      .filter((v) => v && !/^pick\b/i.test(v)); // drop placeholders like "Pick Design"
    // Skip empty options, and broken ones where the only value is the option name
    if (!name || values.length === 0) continue;
    if (values.length === 1 && values[0] === name) continue;
    options.push({ name: cleanLabel(name), values });
  }
  return options;
}

// Builds a short 1–2 sentence overview from Etsy's long description.
// Skips title-like headings, emojis, markdown and "Features" lists.
function overview(description) {
  const clean = description
    .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D|[\u{1F1E6}-\u{1F1FF}]/gu, "") // emojis and flags
    .replace(/\*\*/g, ""); // **bold** markers

  const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
  const isHeading = (l) =>
    !/[.!?]$/.test(l) && (l.length < 90 || / [–|-] /.test(l)) && !/[.!?] /.test(l);
  const isListStart = (l) => /^(product )?features|^how to order|^why you|^perfect for|^[-•\d]/i.test(l);

  const text = lines.find((l) => !isHeading(l) && !isListStart(l)) || lines[0] || "";

  // Take the first sentence, or the first two if the first one is very short
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  let result = sentences[0].trim();
  const withSecond = sentences[1] ? result + " " + sentences[1].trim() : result;
  if (result.length < 70 && withSecond.length <= 180) result = withSecond;

  // Hard limit so every card stays tidy
  if (result.length > 180) result = result.slice(0, 177).replace(/\s+\S*$/, "") + "…";
  return result;
}

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function etsyLinkFor(title, links) {
  const match = links.find((l) => {
    const a = normalize(l.name);
    const b = normalize(title);
    return a && (a.startsWith(b.slice(0, 40)) || b.startsWith(a.slice(0, 40)));
  });
  if (match) return match.etsyUrl;

  
  const query = encodeURIComponent(shortName(title));
  return `https://www.etsy.com/shop/${SHOP_NAME}?search_query=${query}`;
}



const csvPath = process.argv[2];
if (!csvPath) {
  console.error("Usage: node scripts/import-etsy.js path/to/EtsyListingsDownload.csv");
  process.exit(1);
}

const rows = parseCsv(fs.readFileSync(csvPath, "utf8").replace(/^﻿/, ""));


const descFile = path.resolve("scripts/descriptions.json");
const customDescriptions = fs.existsSync(descFile)
  ? JSON.parse(fs.readFileSync(descFile, "utf8"))
  : {};

const linksFile = path.resolve("etsy-links.json");
const links = fs.existsSync(linksFile) ? JSON.parse(fs.readFileSync(linksFile, "utf8")) : [];

const products = rows
  .filter((row) => row.TITLE && row.PRICE) // skip blank rows
  .map((row, index) => {
    const name = shortName(row.TITLE);
    const images = Array.from({ length: 10 }, (_, i) => row[`IMAGE${i + 1}`]).filter(Boolean);
    return {
      id: index + 1,
      name,
      title: row.TITLE,
      category: categoryFor(row.TITLE),
      price: Number(row.PRICE),
      
      description: customDescriptions[name] || overview(row.DESCRIPTION),
      image: images[0] || "",
      images,
      options: optionsFor(row),
      etsyUrl: etsyLinkFor(row.TITLE, links),
      featured: FEATURED.some((f) => row.TITLE.includes(f)),
    };
  });

const categories = ["All", ...CATEGORY_RULES.map(([name]) => name)].filter(
  (c) => c === "All" || products.some((p) => p.category === c)
);

const output = `// AUTO-GENERATED by scripts/import-etsy.js — don't edit by hand.
// To update: download a new CSV from Etsy and run the script again.

export const categories = ${JSON.stringify(categories, null, 2)};

export const products = ${JSON.stringify(products, null, 2)};
`;

fs.writeFileSync("src/data/products.js", output);

console.log(`Imported ${products.length} products into src/data/products.js`);
for (const c of categories.slice(1)) {
  console.log(`  ${c}: ${products.filter((p) => p.category === c).length}`);
}
const missing = products.filter((p) => !customDescriptions[p.name]);
if (missing.length) {
  console.log(`  No custom description yet (used automatic one): ${missing.map((p) => p.name).join(", ")}`);
}
console.log(`  Featured: ${products.filter((p) => p.featured).length}`);
console.log(`  Direct Etsy links matched: ${products.filter((p) => !p.etsyUrl.includes("search_query")).length}`);
