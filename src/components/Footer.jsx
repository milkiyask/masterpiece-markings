import { Link } from "react-router-dom";
import { categories } from "../data/products";

// ---- Edit your business info here ----
const CONTACT = {
  email: "masterpiecemarkings@gmail.com",
  phone: "952-223-8499",
  location: "Burnsville, Minnesota",
  hours: "Monday – Saturday, 9 AM – 6 PM",
};

const SOCIALS = [
  { label: "Etsy", url: "https://www.etsy.com/shop/MasterpieceMarkings" },
  { label: "Instagram", url: "https://www.instagram.com/masterpiecemarkings" },
  { label: "TikTok", url: "https://www.tiktok.com/@masterpiecemarkings" },
];
// --------------------------------------

function Footer() {
  const headingClass =
    "text-sm font-semibold uppercase tracking-wider text-gold";
  const linkClass = "text-cream/75 transition hover:text-gold";

  return (
    <footer className="mt-24 bg-forest text-cream">
      <div className="tibeb" />

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt=""
              className="h-11 w-11 rounded-full bg-white"
            />
            <span className="font-display text-lg font-bold">
              Masterpiece Markings
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            Ethiopian clothing, coffee ceremony pieces and cultural gifts.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-cream/20 px-3 py-1 text-xs font-medium text-cream/80 transition hover:border-gold hover:text-gold"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>

        {/* Shop links, built from your categories */}
        <div>
          <h4 className={headingClass}>Shop</h4>
          <ul className="mt-4 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c}>
                <Link
                  to={
                    c === "All"
                      ? "/shop"
                      : `/shop?category=${encodeURIComponent(c)}`
                  }
                  className={linkClass}
                >
                  {c === "All" ? "All Products" : c}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Help */}
        <div>
          <h4 className={headingClass}>Help</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a
                href={SOCIALS[0].url}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Orders & Checkout (Etsy)
              </a>
            </li>
            <li>
              <a
                href={SOCIALS[0].url}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Shipping & Returns
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className={linkClass}>
                Ask a Question
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className={headingClass}>Contact</h4>
          <ul className="mt-4 space-y-3 text-sm text-cream/75">
            <li>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-gold">
                {CONTACT.email}
              </a>
            </li>
            {CONTACT.phone && (
              <li>
                <a
                  href={`tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`}
                  className="hover:text-gold"
                >
                  {CONTACT.phone}
                </a>
              </li>
            )}
            <li>{CONTACT.location}</li>
            {CONTACT.hours && <li>{CONTACT.hours}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-cream/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Masterpiece Markings. All rights
            reserved.
          </p>
          <p>Secure checkout through Etsy.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
