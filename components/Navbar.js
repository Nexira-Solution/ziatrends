'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Heart,
  MessageCircle,
  Package,
} from 'lucide-react';
import { useCart } from './CartContext';
import { useWishlist } from './WhishlistContext';
import CouponMarquee from './CouponMarquee';

const STORE_NAME = 'ZIA TRENDS';
const DEFAULT_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919500381414';

function SelectField({ value, onChange, disabled, style, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full appearance-none pl-3.5 pr-9 py-2.5 text-sm outline-none disabled:opacity-50 transition-colors"
        style={style}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={1.5}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#777078]"
      />
    </div>
  );
}

// Bulk enquiry modal: collects details and opens WhatsApp with prefilled message
function BulkEnquiryModal({ whatsappNumber, categories, products = [], onClose }) {
  const [form, setForm] = useState({ name: '', phone: '', quantity: '', details: '' });
  const [categoryId, setCategoryId] = useState('');
  const [productId, setProductId] = useState('');
  const [error, setError] = useState('');

  let selectedCategory = null;
  for (const c of categories) {
    if (String(c._id) === categoryId) {
      selectedCategory = { label: c.name, nodes: [c, ...(c.subcategories || [])] };
      break;
    }
    const sub = c.subcategories?.find((s) => String(s._id) === categoryId);
    if (sub) {
      selectedCategory = { label: `${c.name} - ${sub.name}`, nodes: [sub] };
      break;
    }
  }

  const filteredProducts = selectedCategory
    ? products.filter((p) => {
        const key = String(p.category?._id ?? p.category ?? '');
        const slug = p.category?.slug ?? p.categorySlug;
        return selectedCategory.nodes.some(
          (n) => String(n._id) === key || n.slug === key || (slug && n.slug === slug)
        );
      })
    : [];

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function setField(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.replace(/\D/g, '').slice(-10);
    const quantity = form.quantity.trim();

    if (!name) return setError('Please enter your name');
    if (phone.length !== 10) return setError('Enter a valid 10-digit mobile number');
    if (!quantity) return setError('Please enter the quantity needed');
    setError('');

    const lines = [
      `Hi ${STORE_NAME}, I would like to make a bulk enquiry.`,
      '',
      `Name: ${name}`,
      `Phone: ${phone}`,
      selectedCategory && `Category: ${selectedCategory.label}`,
      `Quantity: ${quantity}`,
      form.details.trim() && `Details: ${form.details.trim()}`,
    ].filter(Boolean);

    const number = String(whatsappNumber).replace(/\D/g, '');
    const url = `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  }

  const inputStyle = {
    border: '1px solid #E7DEE2',
    borderRadius: '10px',
    color: '#292329',
    background: '#FFFFFF',
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ background: 'rgba(25,15,20,0.35)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Bulk enquiry"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md p-5 sm:p-6 max-h-[90vh] overflow-y-auto no-scrollbar rounded-t-2xl sm:rounded-2xl bg-white border border-[#EDE7E8] shadow-[0_20px_50px_-15px_rgba(40,20,30,0.18)] animate-slide-up"
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase font-semibold text-[#AE7C28]">
              Wholesale &amp; Custom Orders
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#292329] mt-0.5">
              Bulk Enquiry
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F8EDF1] text-[#777078] hover:text-[#871C45] transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="h-px bg-[#F1ECEE] mb-4" />

        <p className="text-xs text-[#777078] mb-5 leading-relaxed">
          Share your requirements and our team will connect with you on WhatsApp with exclusive pricing.
        </p>

        <div className="space-y-3.5">
          <input
            value={form.name}
            onChange={setField('name')}
            placeholder="Your Name *"
            autoComplete="name"
            className="w-full px-3.5 py-2.5 text-sm outline-none focus:border-[#871C45] transition-colors"
            style={inputStyle}
          />
          <input
            type="tel"
            inputMode="numeric"
            value={form.phone}
            onChange={setField('phone')}
            placeholder="10-digit Phone Number *"
            maxLength={10}
            autoComplete="tel"
            className="w-full px-3.5 py-2.5 text-sm outline-none focus:border-[#871C45] transition-colors"
            style={inputStyle}
          />
          <SelectField
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setProductId('');
            }}
            style={{ ...inputStyle, color: categoryId ? '#292329' : '#777078' }}
          >
            <option value="">Select Category (Optional)</option>
            {categories.map((c) =>
              c.subcategories?.length > 0 ? (
                <optgroup key={c._id} label={c.name}>
                  <option value={String(c._id)}>All {c.name}</option>
                  {c.subcategories.map((sub) => (
                    <option key={sub._id} value={String(sub._id)}>{sub.name}</option>
                  ))}
                </optgroup>
              ) : (
                <option key={c._id} value={String(c._id)}>{c.name}</option>
              )
            )}
          </SelectField>

          <input
            value={form.quantity}
            onChange={setField('quantity')}
            placeholder="Quantity Required (e.g. 50 pieces) *"
            className="w-full px-3.5 py-2.5 text-sm outline-none focus:border-[#871C45] transition-colors"
            style={inputStyle}
          />

          <textarea
            rows={3}
            value={form.details}
            onChange={setField('details')}
            placeholder="Additional requirements (sizes, preferred fabrics, delivery deadline)..."
            className="w-full px-3.5 py-2.5 text-sm outline-none resize-none focus:border-[#871C45] transition-colors"
            style={inputStyle}
          />
        </div>

        {error && <p className="text-xs mt-3 text-[#C03945] font-medium">{error}</p>}

        <button
          type="submit"
          className="w-full mt-6 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white rounded-[10px] bg-[#871C45] hover:bg-[#681332] border border-[#871C45] hover:border-[#D5A64A] transition-colors"
        >
          <MessageCircle size={16} /> Send on WhatsApp
        </button>
      </form>
    </div>
  );
}

export default function Navbar({ categories = [], products = [], whatsappNumber = DEFAULT_WHATSAPP_NUMBER }) {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const { count } = useCart();
  const { wishlist } = useWishlist();
  const wishlistCount = wishlist?.length || 0;

  useEffect(() => {
    if (menuOpen || enquiryOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [menuOpen, enquiryOpen]);

  function onSearch(e) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
    }
  }

  function closeMobileMenu() {
    setMenuOpen(false);
  }

  function openEnquiry() {
    closeMobileMenu();
    setEnquiryOpen(true);
  }

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Collections', hasDropdown: categories.length > 0 },
    { href: '/combo', label: 'Combos' },
    { href: '/about', label: 'Our Story' },
  ];

  return (
    <>
      <CouponMarquee />

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#D5A64A]/40 shadow-[0_2px_16px_-8px_rgba(40,20,30,0.08)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[74px] sm:h-[84px]">
            
            {/* Left: Official Transparent Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2.5 group shrink-0" aria-label={STORE_NAME}>
                <div className="relative h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] shrink-0 transition-transform duration-300 group-hover:scale-[1.03]">
                  <Image
                    src="/logo.png"
                    alt="ZIA TRENDS — Let's Set the Trend!"
                    fill
                    sizes="68px"
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="hidden lg:flex flex-col leading-none">
                  <span className="font-heading text-[18px] font-bold tracking-[0.12em] text-[#871C45]">
                    ZIA TRENDS
                  </span>
                  <span className="text-[9.5px] tracking-[0.2em] uppercase text-[#AE7C28] font-medium mt-1">
                    Let&rsquo;s Set the Trend!
                  </span>
                </div>
              </Link>
            </div>

            {/* Center: Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-[13.5px] font-medium tracking-[0.04em]" aria-label="Main">
              {navItems.map((l) => {
                const active = l.href === '/' ? pathname === '/' : pathname?.startsWith(l.href);
                if (l.hasDropdown) {
                  return (
                    <div
                      key={l.href}
                      className="relative"
                      onMouseEnter={() => setCollectionsOpen(true)}
                      onMouseLeave={() => setCollectionsOpen(false)}
                    >
                      <Link
                        href={l.href}
                        aria-current={active ? 'page' : undefined}
                        className={`relative inline-flex items-center gap-1 px-3.5 lg:px-4 py-2 transition-colors ${
                          active ? 'text-[#871C45] font-semibold' : 'text-[#292329] hover:text-[#871C45]'
                        }`}
                      >
                        <span>{l.label}</span>
                        <ChevronDown size={13} strokeWidth={1.75} className={`transition-transform duration-200 ${collectionsOpen ? 'rotate-180 text-[#871C45]' : 'text-[#AE7C28]'}`} />
                        {active && (
                          <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-[#D5A64A] rounded-full" />
                        )}
                      </Link>

                      {collectionsOpen && (
                        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50 w-56 animate-fade-in">
                          <div className="bg-white rounded-[14px] border border-[#EDE7E8] shadow-[0_14px_34px_-10px_rgba(40,20,30,0.12)] py-2">
                            <div className="px-4 py-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#AE7C28] border-b border-[#F1ECEE] mb-1">
                              Shop by Category
                            </div>
                            {categories.slice(0, 8).map((cat) => (
                              <Link
                                key={cat._id || cat.slug}
                                href={`/category/${cat.slug}`}
                                onClick={() => setCollectionsOpen(false)}
                                className="block px-4 py-2 text-[13px] text-[#292329] hover:bg-[#F8EDF1] hover:text-[#871C45] transition-colors"
                              >
                                {cat.name}
                              </Link>
                            ))}
                            <div className="mt-1 pt-1 border-t border-[#F1ECEE]">
                              <Link
                                href="/products"
                                onClick={() => setCollectionsOpen(false)}
                                className="block px-4 py-2 text-[12px] font-semibold text-[#871C45] hover:bg-[#F8EDF1] transition-colors"
                              >
                                View All Collections &rarr;
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 lg:px-4 py-2 transition-colors ${
                      active ? 'text-[#871C45] font-semibold' : 'text-[#292329] hover:text-[#871C45]'
                    }`}
                  >
                    <span>{l.label}</span>
                    {l.badge && (
                      <span className="text-[9.5px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#FBF6EA] text-[#AE7C28] border border-[#F1D79B] font-semibold">
                        {l.badge}
                      </span>
                    )}
                    {active && (
                      <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-[#D5A64A] rounded-full" />
                    )}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={openEnquiry}
                className="px-3.5 lg:px-4 py-2 text-[#292329] hover:text-[#871C45] transition-colors"
              >
                Bulk Enquiry
              </button>
            </nav>

            {/* Right: Action Icons (Search, Orders, Wishlist, Shopping Bag) */}
            <div className="flex items-center gap-0.5 sm:gap-1.5">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#871C45] hover:bg-[#F8EDF1] hover:text-[#681332] transition-colors"
                aria-label="Search Collection"
              >
                <Search size={18} strokeWidth={1.6} />
              </button>

              <Link
                href="/orders"
                className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center text-[#871C45] hover:bg-[#F8EDF1] hover:text-[#681332] transition-colors"
                aria-label="My Orders"
                title="Track Orders"
              >
                <Package size={18} strokeWidth={1.6} />
              </Link>

              <Link
                href="/wishlist"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#871C45] hover:bg-[#F8EDF1] hover:text-[#681332] transition-colors"
                aria-label="Wishlist"
              >
                <Heart size={18} strokeWidth={1.6} />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-semibold bg-[#871C45] text-white flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/cart"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#871C45] hover:bg-[#F8EDF1] hover:text-[#681332] transition-colors"
                aria-label="Shopping Bag"
              >
                <ShoppingBag size={18} strokeWidth={1.6} />
                {count > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-semibold bg-[#871C45] text-white flex items-center justify-center">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </Link>

              <button
                className="md:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F8EDF1] text-[#871C45] hover:text-[#681332] transition-colors"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle Menu"
              >
                {menuOpen ? <X size={21} strokeWidth={1.6} /> : <Menu size={21} strokeWidth={1.6} />}
              </button>
            </div>

          </div>

          {/* Inline Search Bar Reveal */}
          {searchOpen && (
            <form
              onSubmit={onSearch}
              className="py-3 border-t border-[#F1ECEE] flex items-center gap-3 animate-slide-up bg-white"
            >
              <Search size={16} className="text-[#D5A64A] shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sarees, kurtis, salwar sets, nighties..."
                className="bg-transparent outline-none w-full text-sm placeholder:text-[#A19AA0] text-[#292329]"
              />
              <button
                type="submit"
                className="hidden sm:inline-flex px-4 py-1.5 rounded-[8px] bg-[#871C45] hover:bg-[#681332] text-white text-xs font-medium tracking-wide transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs uppercase tracking-wider text-[#777078] hover:text-[#871C45] px-2 py-1 transition-colors"
              >
                Close
              </button>
            </form>
          )}
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-[60] flex">
          <div
            className="fixed inset-0 backdrop-blur-[2px]"
            style={{ background: 'rgba(25,15,20,0.35)' }}
            onClick={closeMobileMenu}
          />
          <div className="relative ml-auto w-[84%] max-w-sm bg-white h-full flex flex-col border-l border-[#EDE7E8] shadow-[0_20px_50px_rgba(40,20,30,0.16)] animate-fade-in">
            {/* Drawer Top */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EDE7E8] bg-white">
              <div className="flex items-center gap-2.5">
                <div className="relative w-11 h-11 shrink-0">
                  <Image src="/logo.png" alt={STORE_NAME} fill sizes="44px" className="object-contain" />
                </div>
                <div>
                  <span className="font-heading font-bold text-sm tracking-[0.1em] text-[#871C45] block leading-none">
                    ZIA TRENDS
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.16em] text-[#AE7C28] block mt-1">
                    Let&rsquo;s Set the Trend!
                  </span>
                </div>
              </div>
              <button
                onClick={closeMobileMenu}
                className="p-2 rounded-full hover:bg-[#F8EDF1] text-[#777078] hover:text-[#871C45]"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Links */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-0.5">
              {[
                { href: '/', label: 'Home' },
                { href: '/products', label: 'All Collections' },
                { href: '/combo', label: 'Combo Offers' },
                { href: '/orders', label: 'Track Orders' },
                { href: '/wishlist', label: 'Wishlist', count: wishlistCount },
                { href: '/about', label: 'Our Story' },
              ].map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={`flex items-center justify-between py-3 border-b border-[#F1ECEE] font-heading text-[16px] font-semibold transition-colors ${
                      active ? 'text-[#871C45]' : 'text-[#292329] hover:text-[#871C45]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <span className="text-[10px] font-body bg-[#871C45] text-white px-2 py-0.5 rounded-full font-semibold">
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}

              {categories.length > 0 && (
                <div className="pt-4 pb-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#AE7C28] block mb-2">
                    Categories
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {categories.slice(0, 8).map((cat) => (
                      <Link
                        key={cat._id || cat.slug}
                        href={`/category/${cat.slug}`}
                        onClick={closeMobileMenu}
                        className="px-3 py-1.5 rounded-full text-xs text-[#292329] bg-[#FAF8F9] border border-[#EDE7E8] hover:border-[#D5A64A] hover:text-[#871C45] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={openEnquiry}
                className="w-full text-left py-3 border-b border-[#F1ECEE] font-heading text-[16px] font-semibold text-[#292329] hover:text-[#871C45]"
              >
                Bulk Enquiry
              </button>
            </div>

            {/* Drawer Bottom Contact */}
            <div className="p-5 border-t border-[#EDE7E8] bg-white space-y-2.5">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-[10px] flex items-center justify-center gap-2 bg-[#871C45] hover:bg-[#681332] text-white text-xs tracking-[0.14em] uppercase font-semibold transition-colors"
              >
                <MessageCircle size={15} /> WhatsApp Support
              </a>
              <p className="text-center text-[11px] text-[#777078]">
                Need assistance? Call +91 9500381414
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Enquiry Modal */}
      {enquiryOpen && (
        <BulkEnquiryModal
          whatsappNumber={whatsappNumber}
          categories={categories}
          products={products}
          onClose={() => setEnquiryOpen(false)}
        />
      )}
    </>
  );
}
