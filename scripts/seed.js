/**
 * Run with: npm run seed
 * Seeds the boutique data for ZIA TRENDS:
 * - Admin account
 * - Store Settings (linked to admin settings & storefront footer)
 * - Default Categories with boutique imagery
 * - Sample Products (Kurtis, Salwar Sets, Nighties) with variants
 * - Dynamic Carousel Banners
 */
require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in .env. Add your MongoDB Atlas connection string first.');
    process.exit(1);
  }

  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('✓ Connected to MongoDB Atlas');

  // Schemas
  const AdminSchema = new mongoose.Schema(
    { name: String, email: { type: String, unique: true }, passwordHash: String, role: String },
    { timestamps: true }
  );

  const CategorySchema = new mongoose.Schema(
    { name: String, slug: { type: String, unique: true }, image: String, description: String, sizes: [String], sortOrder: Number, isActive: Boolean },
    { timestamps: true }
  );

  const SettingsSchema = new mongoose.Schema({ key: { type: String, unique: true } }, { strict: false, timestamps: true });

  const VariantSchema = new mongoose.Schema(
    {
      color: String,
      colorHex: String,
      images: [String],
      price: Number,
      compareAtPrice: Number,
      sizes: [{ size: String, stock: Number, sku: String, price: Number }]
    },
    { _id: true }
  );

  const ProductSchema = new mongoose.Schema(
    {
      name: String,
      slug: { type: String, unique: true },
      sku: { type: String, unique: true },
      description: String,
      category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
      fabric: String,
      tags: [String],
      variants: [VariantSchema],
      basePrice: Number,
      rating: Number,
      reviewCount: Number,
      isBestSeller: Boolean,
      isTopSeller: Boolean,
      isActiveSeller: Boolean,
      isFeatured: Boolean,
      isActive: Boolean,
      soldCount: Number,
    },
    { timestamps: true }
  );

  const BannerSchema = new mongoose.Schema(
    {
      title: String,
      subtitle: String,
      image: String,
      mobileImage: String,
      link: String,
      buttonText: String,
      sortOrder: Number,
      isActive: Boolean
    },
    { timestamps: true }
  );

  const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
  const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
  const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
  const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
  const Banner = mongoose.models.Banner || mongoose.model('Banner', BannerSchema);

  // 1. Admin Account
  const email = (process.env.ADMIN_EMAIL || 'ziatrendss@gmail.com').toLowerCase();
  const existingAdmin = await Admin.findOne({ email });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10);
    await Admin.create({ name: 'Zia Trends Admin', email, passwordHash, role: 'owner' });
    console.log(`✓ Created admin account: ${email}`);
  } else {
    console.log(`✓ Admin account exists: ${email}`);
  }

  // 2. Global Store Settings for Zia Trends
  await Settings.findOneAndUpdate(
    { key: 'global' },
    {
      $set: {
        key: 'global',
        storeName: 'ZIA TRENDS',
        businessUnitOf: 'Zia Trends',
        tagline: "Women's Fashion Boutique",
        whatsapp: '919095590333',
        phone: '9095590333',
        phone2: '9344244794',
        email: 'ziatrendss@gmail.com',
        instagram: '',
        address: '23/65/23, Muttaicadu, Kumarapuram (PO)',
        logo: '/zia-logo.jpeg',
        shippingFee: 49,
        freeShippingAbove: 999,
        seoTitle: "Zia Trends | Women's Fashion Boutique",
        seoDescription: "Discover women's kurtis, salwar sets, nighties and ethnic boutique collections at Zia Trends."
      }
    },
    { upsert: true, new: true }
  );
  console.log('✓ Store settings updated for ZIA TRENDS');

  // 3. Categories with Images
  const img = (id, w = 800, q = 80) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;
  const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

  const categoriesData = [
    { name: 'Salwar Set', sizes: ALL_SIZES, image: img('1617627143750-d86bc21e42bb'), description: 'Elegant salwar suit sets with matching dupattas for everyday charm and celebrations.' },
    { name: 'Rayon Umbrella Kurtis', sizes: ALL_SIZES, image: img('1610030469983-98e550d6193c'), description: 'Graceful flared umbrella kurtis in breathable, silky-soft rayon fabric.' },
    { name: 'Side Open Kurtis', sizes: ALL_SIZES, image: img('1583391733956-3750e0ff4e8b'), description: 'Versatile straight-cut side open kurtis for college, office, and casual days.' },
    { name: 'Umbrella Kurtis', sizes: ALL_SIZES, image: img('1572804013309-59a88b7e92f1'), description: 'Flared silhouettes with a feminine drape and everyday comfort.' },
    { name: 'Nighties', sizes: ['M', 'L', 'XL', 'XXL', 'Free Size'], image: img('1596755094514-f87e34085b2c'), description: 'Breathable cotton nightwear with reinforced seams and relaxed tailoring.' },
    { name: 'Innerwear', sizes: ['S', 'M', 'L', 'XL'], image: img('1515886657613-9f3515b0c78f'), description: 'Everyday comfort essentials in smooth, stretchable, skin-friendly fabrics.' },
    { name: '2 Piece Set', sizes: ALL_SIZES, image: img('1529139574466-a303027c1d8b'), description: 'Coordinated kurti and bottom sets for effortless styling.' }
  ];

  const categoryMap = {};
  for (let i = 0; i < categoriesData.length; i++) {
    const c = categoriesData[i];
    const slug = slugify(c.name, { lower: true });
    categoryMap[slug] = await Category.findOneAndUpdate(
      { slug },
      { $set: { ...c, slug, sortOrder: i, isActive: true } },
      { upsert: true, new: true }
    );
  }
  console.log(`✓ Verified/updated ${categoriesData.length} categories with imagery`);

  // 4. Sample Products (ratings and sales start at zero)
  const productsCount = await Product.countDocuments();
  if (productsCount === 0) {
    console.log('Seeding sample products into catalog...');

    const product = ({ name, code, category, fabric, tags, price, mrp, color, colorHex, photo, stock, description }) => {
      const sku = `ZT-${code}`;
      return {
        name,
        slug: slugify(name, { lower: true, strict: true }),
        sku,
        description,
        category: categoryMap[category]?._id,
        fabric,
        tags,
        basePrice: price,
        rating: 0,
        reviewCount: 0,
        soldCount: 0,
        isBestSeller: false,
        isTopSeller: false,
        isActiveSeller: true,
        isFeatured: true,
        isActive: true,
        variants: [
          {
            color,
            colorHex,
            price,
            compareAtPrice: mrp,
            images: [img(photo)],
            sizes: Object.entries(stock).map(([size, qty]) => ({ size, stock: qty, sku: `${sku}-${size}`, price }))
          }
        ]
      };
    };

    const sampleProducts = [
      product({
        name: 'Floral Anarkali Rayon Umbrella Kurti', code: 'RAYON-001', category: 'rayon-umbrella-kurtis',
        fabric: 'Premium 14kg Rayon', tags: ['kurti', 'umbrella', 'anarkali', 'rayon'],
        price: 799, mrp: 1299, color: 'Rose Wine', colorHex: '#B98270', photo: '1610030469983-98e550d6193c',
        stock: { M: 15, L: 20, XL: 12, XXL: 8 },
        description: 'Flared anarkali kurti in premium 14kg rayon with foil botanical motifs. Soft, breathable, with a flowing silhouette.'
      }),
      product({
        name: 'Pure Cotton Straight Cut Side Open Kurti', code: 'COTTON-002', category: 'side-open-kurtis',
        fabric: '100% Combed Cotton', tags: ['kurti', 'cotton', 'side-open', 'office-wear'],
        price: 549, mrp: 899, color: 'Sage Mint', colorHex: '#8CA08B', photo: '1583391733956-3750e0ff4e8b',
        stock: { S: 10, M: 18, L: 15, XL: 10 },
        description: 'Straight cut kurti in fine combed cotton with a wooden button placket and comfortable side slits.'
      }),
      product({
        name: 'Festive Salwar Suit Set with Dupatta', code: 'SALWAR-003', category: 'salwar-set',
        fabric: 'Cotton Silk Blend', tags: ['salwar', 'suit', 'festive', 'dupatta'],
        price: 1299, mrp: 1999, color: 'Powder Sky Blue', colorHex: '#94B4C1', photo: '1617627143750-d86bc21e42bb',
        stock: { M: 12, L: 14, XL: 8 },
        description: '3-piece festive set with zari embroidery, matching cotton silk pants, and a printed organza dupatta.'
      }),
      product({
        name: 'Soft Breathable Cotton Printed Daily Nighty', code: 'NIGHTY-004', category: 'nighties',
        fabric: '100% Breathable Cotton', tags: ['nighty', 'cotton', 'dailywear', 'comfort'],
        price: 399, mrp: 650, color: 'Blush Coral', colorHex: '#D8B5A9', photo: '1596755094514-f87e34085b2c',
        stock: { L: 25, XL: 30, XXL: 20 },
        description: 'Ultra-soft breathable nighty with floral prints and durable interlock stitching.'
      }),
      product({
        name: 'Embroidered 2-Piece Kurti and Pant Set', code: '2PC-005', category: '2-piece-set',
        fabric: 'Slub Cotton Blend', tags: ['2piece', 'co-ord', 'kurti-pant', 'stylish'],
        price: 999, mrp: 1499, color: 'Navy Ivory', colorHex: '#172333', photo: '1515886657613-9f3515b0c78f',
        stock: { M: 15, L: 18, XL: 12 },
        description: 'Two-piece set with thread embroidery at the neckline and relaxed ankle-length cigarette pants.'
      }),
      product({
        name: 'Tiered Flared Umbrella Party Kurti', code: 'UMB-006', category: 'umbrella-kurtis',
        fabric: 'Heavy Rayon', tags: ['umbrella', 'tiered', 'kurti', 'festive'],
        price: 849, mrp: 1350, color: 'Terracotta Rust', colorHex: '#B98270', photo: '1572804013309-59a88b7e92f1',
        stock: { M: 14, L: 20, XL: 15 },
        description: 'Multi-tiered umbrella silhouette with a grand sweep, for family gatherings and festivals.'
      })
    ];

    await Product.create(sampleProducts);
    console.log(`✓ Seeded ${sampleProducts.length} sample products`);
  } else {
    console.log(`✓ Database already has ${productsCount} products`);
  }

  // 5. Dynamic Carousel Banners
  const bannersCount = await Banner.countDocuments();
  if (bannersCount === 0) {
    await Banner.create([
      {
        title: 'Timeless Festive & Everyday Edit',
        subtitle: 'Kurtis, Salwar Sets & Daily Comforts',
        image: img('1610030469983-98e550d6193c', 1600, 85),
        link: '/products',
        buttonText: 'Explore Collection',
        sortOrder: 0,
        isActive: true
      },
      {
        title: 'The Graceful Salwar Collection',
        subtitle: 'Elegantly Tailored with Matching Dupattas',
        image: img('1617627143750-d86bc21e42bb', 1600, 85),
        link: '/category/salwar-set',
        buttonText: 'Shop Salwar Sets',
        sortOrder: 1,
        isActive: true
      }
    ]);
    console.log('✓ Seeded carousel banners');
  } else {
    console.log(`✓ Database already has ${bannersCount} banners`);
  }

  console.log('\n=============================================');
  console.log('🎉 SEED COMPLETED SUCCESSFULLY!');
  console.log('Store Name: ZIA TRENDS');
  console.log('Admin Login URL: http://localhost:3000/admin/login');
  console.log(`Admin Email: ${email}`);
  console.log(`Admin Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'} (applies only to a newly created account)`);
  console.log('=============================================\n');

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error('Error during seed:', e);
  process.exit(1);
});