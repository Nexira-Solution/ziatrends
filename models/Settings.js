import mongoose from 'mongoose';

// Per-state shipping override. A field left null means "use the global value".
const StateShippingSchema = new mongoose.Schema(
  {
    state: { type: String, required: true },
    enabled: { type: Boolean, default: true }, // false = we don't deliver here
    pricePerKg: { type: Number, default: null },
    defaultShippingCharge: { type: Number, default: null },
    freeShippingAbove: { type: Number, default: null }
  },
  { _id: false }
);

// Destination country for international shipping.
const InternationalShippingRuleSchema = new mongoose.Schema(
  {
    country: { type: String, required: true },
    countryCode: { type: String, default: '' },
    shippingCharge: { type: Number, required: true, min: 0 },
    freeShippingAbove: { type: Number, default: null, min: 0 },
    enabled: { type: Boolean, default: true }
  },
  { _id: false }
);

// Quantity-based wholesale discount tiers.
const WholesaleTierSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true, min: 1 },
    maxQty: { type: Number, default: null },
    discountType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
    discountValue: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' }
  },
  { _id: false }
);

// One YouTube live / video slot (Yesterday, Today or Tomorrow).
const LiveSlotSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    url: { type: String, default: '' } // any YouTube link; parsed by lib/youtube.js
  },
  { _id: false }
);

const LiveStreamsSchema = new mongoose.Schema(
  {
    yesterday: { type: LiveSlotSchema, default: () => ({}) },
    today: { type: LiveSlotSchema, default: () => ({}) },
    tomorrow: { type: LiveSlotSchema, default: () => ({}) }
  },
  { _id: false }
);

// Trust benefits strip shown on the product details page.
const TrustBenefitSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    icon: { type: String, default: 'shield-check' },
    enabled: { type: Boolean, default: true }
  },
  { _id: false }
);

const DEFAULT_TRUST_BENEFITS = [
  { title: 'Secure Shopping', icon: 'truck', enabled: true },
  { title: 'Quality Assured', icon: 'shield-check', enabled: true },
  { title: 'Easy Returns', icon: 'refresh-cw', enabled: true },
  { title: 'Customer Support', icon: 'headset', enabled: true }
];

const AboutBannerSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: 'The House of ZIA' },
    heading: { type: String, default: 'Crafted with devotion, designed for' },
    highlight: { type: String, default: 'modern grace' },
    description: {
      type: String,
      default:
        'At ZIA TRENDS every piece is chosen with discernment — breezy daily cottons, graceful rayon flares, festive salwar ensembles and timeless sarees delivered with care to your doorstep.'
    },
    image: { type: String, default: '/images/hero/hero-model.jpg' },
    ctaText: { type: String, default: 'Read Our Story' },
    ctaHref: { type: String, default: '/about' }
  },
  { _id: false }
);

const AboutPageSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: 'Our Story & Philosophy' },
    heading: { type: String, default: 'The Story Behind' },
    highlight: { type: String, default: 'ZIA TRENDS' },
    intro: {
      type: String,
      default:
        'Born from a passion for timeless Indian ethnic wear, ZIA TRENDS brings together refined craftsmanship, effortless comfort, and modern boutique styling — so you can always set the trend.'
    },
    storyHeading: { type: String, default: 'Every Stitch Tells a Tale of' },
    storyHighlight: { type: String, default: 'Grace' },
    storyParagraph1: {
      type: String,
      default:
        'We understand that modern Indian women balance tradition and individuality with effortless poise. Our collections celebrate this duality — from classic straight-cut cotton kurtis to trending rayon umbrella silhouettes, festive salwar suit sets, graceful sarees, and nighties designed for comfort.'
    },
    storyParagraph2: {
      type: String,
      default:
        'Every design is curated for rich textiles, lasting colors, and genuine value. We take pride in serving thousands of satisfied patrons across Tamil Nadu and throughout India with warmth and honesty.'
    }
  },
  { _id: false }
);

const SettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    storeName: { type: String },
    tagline: { type: String, default: "Let's Set the Trend!" },
    logo: { type: String },
    phone: { type: String },
    email: { type: String },
    whatsapp: { type: String },
    instagram: { type: String },
    address: { type: String },
    footerDescription: {
      type: String,
      default:
        'A luxury celebration of timeless Indian ethnic fashion. Thoughtfully curated sarees, kurtis, salwar ensembles and everyday comforts crafted for effortless elegance.'
    },

    // Homepage Brand Story / About Banner (40vh rounded banner)
    aboutBanner: { type: AboutBannerSchema, default: () => ({}) },

    // About Us page content
    aboutPage: { type: AboutPageSchema, default: () => ({}) },

    // Weight-based shipping. See lib/shipping.js, the only place this is calculated.
    // `shippingFee` is legacy and no longer read by the shipping calculator.
    shippingFee: { type: Number, default: 0 },
    weightPerPiece: { type: Number, default: 0 }, // grams, per single piece
    pricePerKg: { type: Number, default: 0 }, // ₹ per kg (rounded up)

    // Flat fallback when weight-based shipping can't be computed.
    defaultShippingCharge: { type: Number, default: 0 },

    // Subtotal (₹) at or above which shipping is free. 0 = disabled.
    freeShippingAbove: { type: Number, default: 0 },

    // State-wise overrides plus a per-state "deliverable" switch.
    stateShipping: { type: [StateShippingSchema], default: [] },

    // International shipping configuration
    internationalShippingEnabled: { type: Boolean, default: false },
    internationalShipping: { type: [InternationalShippingRuleSchema], default: [] },
    internationalPaymentEnabled: { type: Boolean, default: true },

    // Wholesale / bulk purchase discounts
    wholesaleDiscountsEnabled: { type: Boolean, default: false },
    wholesaleTiers: { type: [WholesaleTierSchema], default: [] },

    // YouTube live links shown on the homepage.
    liveStreams: { type: LiveStreamsSchema, default: () => ({}) },

    // Product details trust benefits strip (editable from /admin/settings).
    trustBenefits: { type: [TrustBenefitSchema], default: DEFAULT_TRUST_BENEFITS },

    seoTitle: { type: String },
    seoDescription: { type: String }
  },
  { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);