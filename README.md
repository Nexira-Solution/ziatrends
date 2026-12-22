# ZIA TRENDS — Luxury Ethnic Fashion E-commerce Platform

> **Let's Set the Trend!**

A complete, mobile-responsive luxury Indian ethnic fashion e-commerce platform built with **Next.js 14 (App Router)**, **Tailwind CSS**, and **MongoDB**, designed in a refined **Pure White (`#FFFFFF`) · Burgundy (`#871C45`) · Metallic Gold (`#D5A64A`)** boutique theme with unified **Outfit** typography.

Includes both a full **customer storefront** and a dynamic **Admin Studio** (`/admin`).

---

## Key Features

### Customer Storefront
- **Editorial Home Page (`/`)**: Rounded `80vh` banner carousel (`BannerCarousel`), arched category showcase linking directly to filtered `/products?category=<slug>`, Fresh Arrivals, Combo Collections, dynamic **`40vh` Brand Story Banner**, Customer Reviews, and Shop by Reels.
- **All Products & Discovery (`/products`, `/search`, `/category/[slug]`)**:
  - Luxury **horizontal category pill filter bar** with circular thumbnails, full category names, and live MongoDB product counts.
  - **Heritage Scalloped Arch hanging SVG cards** (`HeritageArchCard`) with continuous gold rod display, wishlist toggle, Add to Cart, and Buy Now.
  - **Grid / List view toggle** (2 products per row on mobile in both Grid and List views; compact mobile List cards showing image, title, price, Add & View buttons).
  - Sorting, pagination, and search with shimmer skeletons.
- **Product Details (`/product/[slug]`)**:
  - Two-column desktop layout fitting cleanly within `100vh` with a **fixed-height sticky gallery** (vertical thumbnails + arrows, zoom lightbox, video support).
  - Color swatches, size selection, dynamic category/product **Size Chart modal**, live stock indicators, quantity stepper, Add to Cart, Buy Now, and Wishlist.
  - **Dynamic Trust Benefits Strip** managed from **Admin → Settings → Trust Badges**.
  - Product tabs (`Description`, `Specifications`, `Fabric & Care`, `Reviews`) and Related Products carousel (2 cards on mobile).
- **Luxury Thermal Receipt Cart (`/cart`)**: 3D burgundy thermal receipt printer animation (`ReceiptPrinter`) with scrollable product rows, live qty stepper, dynamic subtotal/shipping/wholesale/tax summary, Continue Shopping, Click to Pay, and Replay Print.
- **Checkout & Orders (`/checkout`, `/orders`, `/order-success/[id]`)**: Razorpay online payments + Cash on Delivery, coupon codes, state-wise & international shipping rules, wholesale quantity discount tiers, printable **Invoice** (`/invoice/[orderId]`), and **Courier Shipping Label** (`/courier-bill/[orderId]`).
- **About Us (`/about`) & Footer**: Dynamically driven from **Admin → Settings**.
- **Combos (`/combo`, `/combo/[slug]`)**, **Wishlist (`/wishlist`)**, and **Bulk Enquiry** WhatsApp popup modal.
- **Branding & SEO**: Official transparent `/logo.png` used across header, footer, admin, and favicon (`app/icon.png`, `app/apple-icon.png`), dynamic metadata, `sitemap.xml`, and `robots.txt`.

### Admin Studio (`/admin`)
- **Authentication**: JWT cookie-based admin login (`/admin/login`).
- **Dashboard (`/admin`)**: Sales KPIs, 14-day revenue chart (Recharts), pending orders, low stock alerts, and top products.
- **Products & Inventory**: Multi-variant product editor (colors, images, video, per-size stock, custom size charts), bulk product editor, and quick inventory management.
- **Catalog & Marketing**: Categories, Combo Offers, Homepage Banners, Shop by Reels, Reviews moderation, and Coupons.
- **Orders & Reports**: Order status workflow, courier/AWB tracking, barcode/QR scan-to-ship, printable invoices & shipping labels, and CSV sales report exports.
- **AI Cofounder (`/admin/cofounder`)**: Integrated business assistant powered by Anthropic SDK.
- **Tabbed Store Settings Studio (`/admin/settings`)**:
  - **Brand & Footer** — Store name, tagline, WhatsApp, phone, email, Instagram, address, footer description.
  - **Banner & About** — Homepage `40vh` Brand Story banner (with live preview) and `/about` page content.
  - **Shipping** — Weight-based default rates, state-wise overrides, and international shipping destinations.
  - **Wholesale** — Quantity-based discount tiers.
  - **Trust Badges** — Editable product details Trust Benefits strip (title, icon, show/hide, up to 8 items).
  - **YouTube Live** — Yesterday / Today / Tomorrow live stream links.
  - **SEO** — Default meta title and description.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18
- **Styling:** Tailwind CSS 3, Outfit (Google Fonts), `lucide-react`, `framer-motion`
- **Database:** MongoDB + Mongoose 8
- **Payments:** Razorpay + Cash on Delivery
- **Charts & Notifications:** Recharts, `react-hot-toast`
- **Media & Integrations:** Cloudinary, AWS S3 SDK, Anthropic SDK, Sharp

---

## Getting Started

### 1. Prerequisites
- **Node.js 18+**
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Razorpay** account *(optional — Cash on Delivery works without keys)*

### 2. Installation

```bash
# Install dependencies
npm install

# Copy environment template and configure your keys
cp .env.example .env
```

### 3. Environment Variables (`.env`)
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Long random string for admin JWT cookies
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` — Razorpay API keys (optional for COD testing)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — Initial admin credentials (used by seed script)
- `NEXT_PUBLIC_SITE_URL` — Production site URL (e.g. `https://www.ziatrends.com`)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — WhatsApp number with country code

### 4. Seed & Run

```bash
# One-time setup: create initial admin account, categories, and global settings
npm run seed

# Start local development server
npm run dev
```

- **Storefront:** `http://localhost:3000`
- **Admin Studio:** `http://localhost:3000/admin/login`

### 5. Production Build

```bash
npm run build
npm run start
```

---

## Project Structure

```text
app/
  (shop)/              Customer storefront (home, products, product, category, search, combo, cart, checkout, orders, wishlist, about, bulk-enquiry, invoice, courier-bill)
  admin/               Admin Studio pages (dashboard, products, categories, size-charts, orders, inventory, combos, banners, reels, reviews, coupons, reports, cofounder, settings)
  api/                 REST API routes (products, categories, orders, coupons, banners, reels, reviews, combos, payment, admin/settings, etc.)
  icon.png             Favicon (from public/logo.png)
  apple-icon.png       Apple touch icon (from public/logo.png)
  globals.css          Global design tokens, Outfit typography, and component styles
components/
  admin/               Admin shell, forms, modals, and selectors
  checkout/            3D thermal receipt printer cart components
  home/                Hero, CategoryShowcase, and homepage sections
  products/            CollectionPillBar, ShowcaseGallery, and ShowcaseCard
  HeritageArchCard.jsx Scalloped arch hanging product card
  Navbar.js / Footer.js / BannerCarousel.js / CartContext.js / WhishlistContext.jsx
models/                Mongoose schemas (Product, Category, Order, Coupon, Banner, Reel, Review, Combo, Settings, Admin)
lib/                   Database connection, auth helpers, shipping, cartWeight, cardProduct, whatsapp, youtube, utils
public/                Official transparent logo.png and static images
scripts/               Database seed script
```

---

## Deployment

Deploy seamlessly on **Vercel**:
1. Connect this GitHub repository (`https://github.com/Nexira-Solution/ziatrends.git`).
2. Add all variables from `.env` in **Project Settings → Environment Variables**.
3. Ensure MongoDB Atlas Network Access allows connections from Vercel (`0.0.0.0/0`).
4. Deploy from the `main` branch.

---

Crafted by **Nexira Solution** for **ZIA TRENDS**.
