'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Trash2,
  Plus,
  Store,
  Image as ImageIcon,
  Truck,
  Percent,
  ShieldCheck,
  Youtube,
  Search,
  Save,
} from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';
import { getYouTubeId } from '@/lib/youtube';

const LIVE_DAYS = [
  ['yesterday', 'Yesterday (replay)'],
  ['today', 'Today (live)'],
  ['tomorrow', 'Tomorrow (upcoming)'],
];

const TRUST_ICON_OPTIONS = [
  { value: 'truck', label: 'Truck / Shipping' },
  { value: 'shield-check', label: 'Shield / Quality' },
  { value: 'refresh-cw', label: 'Returns / Exchange' },
  { value: 'headset', label: 'Support / Headset' },
  { value: 'sparkles', label: 'Sparkles / Luxury' },
  { value: 'badge-check', label: 'Badge / Verified' },
  { value: 'package', label: 'Package / Delivery' },
  { value: 'lock', label: 'Lock / Secure Pay' },
  { value: 'heart', label: 'Heart / Care' },
];

const DEFAULT_TRUST_BENEFITS = [
  { title: 'Secure Shopping', icon: 'truck', enabled: true },
  { title: 'Quality Assured', icon: 'shield-check', enabled: true },
  { title: 'Easy Returns', icon: 'refresh-cw', enabled: true },
  { title: 'Customer Support', icon: 'headset', enabled: true },
];

const DEFAULT_ABOUT_BANNER = {
  eyebrow: 'The House of ZIA',
  heading: 'Crafted with devotion, designed for',
  highlight: 'modern grace',
  description:
    'At ZIA TRENDS every piece is chosen with discernment — breezy daily cottons, graceful rayon flares, festive salwar ensembles and timeless sarees delivered with care to your doorstep.',
  image: '/images/hero/hero-model.jpg',
  ctaText: 'Read Our Story',
  ctaHref: '/about',
};

const DEFAULT_ABOUT_PAGE = {
  eyebrow: 'Our Story & Philosophy',
  heading: 'The Story Behind',
  highlight: 'ZIA TRENDS',
  intro:
    'Born from a passion for timeless Indian ethnic wear, ZIA TRENDS brings together refined craftsmanship, effortless comfort, and modern boutique styling — so you can always set the trend.',
  storyHeading: 'Every Stitch Tells a Tale of',
  storyHighlight: 'Grace',
  storyParagraph1:
    'We understand that modern Indian women balance tradition and individuality with effortless poise. Our collections celebrate this duality — from classic straight-cut cotton kurtis to trending rayon umbrella silhouettes, festive salwar suit sets, graceful sarees, and nighties designed for comfort.',
  storyParagraph2:
    'Every design is curated for rich textiles, lasting colors, and genuine value. We take pride in serving thousands of satisfied patrons across Tamil Nadu and throughout India with warmth and honesty.',
};

const TABS = [
  { id: 'brand', label: 'Brand & Footer', icon: Store },
  { id: 'content', label: 'Banner & About', icon: ImageIcon },
  { id: 'shipping', label: 'Shipping', icon: Truck },
  { id: 'wholesale', label: 'Wholesale', icon: Percent },
  { id: 'trust', label: 'Trust Badges', icon: ShieldCheck },
  { id: 'live', label: 'YouTube Live', icon: Youtube },
  { id: 'seo', label: 'SEO', icon: Search },
];

function FieldLabel({ children, hint }) {
  return (
    <div className="mb-1.5">
      <label className="text-[13px] font-semibold text-[#292329] block">{children}</label>
      {hint && <p className="text-[11.5px] text-[#777078] mt-0.5">{hint}</p>}
    </div>
  );
}

function SectionCard({ title, description, action, children }) {
  return (
    <div className="bg-white border border-[#EDE7E8] rounded-[16px] p-5 sm:p-6 shadow-[0_4px_18px_rgba(41,35,41,0.03)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F1ECEE]">
        <div>
          <h2 className="text-base font-bold text-[#292329]">{title}</h2>
          {description && <p className="text-xs text-[#777078] mt-0.5">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [activeTab, setActiveTab] = useState('brand');
  const [saving, setSaving] = useState(false);
  const [stateToAdd, setStateToAdd] = useState('');
  const [newCountry, setNewCountry] = useState({ country: '', countryCode: '', shippingCharge: '', freeShippingAbove: '' });
  const [newTier, setNewTier] = useState({ minQty: '', maxQty: '', discountType: 'percentage', discountValue: '', description: '' });
  const [newBenefit, setNewBenefit] = useState({ title: '', icon: 'shield-check' });

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) =>
        setForm({
          ...d.settings,
          stateShipping: d.settings.stateShipping || [],
          internationalShipping: d.settings.internationalShipping || [],
          internationalShippingEnabled: Boolean(d.settings.internationalShippingEnabled),
          internationalPaymentEnabled: Boolean(d.settings.internationalPaymentEnabled),
          wholesaleDiscountsEnabled: Boolean(d.settings.wholesaleDiscountsEnabled),
          wholesaleTiers: d.settings.wholesaleTiers || [],
          liveStreams: {
            yesterday: { title: '', url: '', ...d.settings.liveStreams?.yesterday },
            today: { title: '', url: '', ...d.settings.liveStreams?.today },
            tomorrow: { title: '', url: '', ...d.settings.liveStreams?.tomorrow },
          },
          trustBenefits:
            Array.isArray(d.settings.trustBenefits) && d.settings.trustBenefits.length > 0
              ? d.settings.trustBenefits
              : DEFAULT_TRUST_BENEFITS,
          tagline: d.settings.tagline || "Let's Set the Trend!",
          phone: d.settings.phone || '',
          email: d.settings.email || '',
          footerDescription:
            d.settings.footerDescription ||
            'A luxury celebration of timeless Indian ethnic fashion. Thoughtfully curated sarees, kurtis, salwar ensembles and everyday comforts crafted for effortless elegance.',
          aboutBanner: {
            ...DEFAULT_ABOUT_BANNER,
            ...(d.settings.aboutBanner || {}),
          },
          aboutPage: {
            ...DEFAULT_ABOUT_PAGE,
            ...(d.settings.aboutPage || {}),
          },
        })
      );
  }, []);

  async function submit(e) {
    if (e) e.preventDefault();

    const badDay = LIVE_DAYS.find(([day]) => {
      const url = form.liveStreams[day].url.trim();
      return url && !getYouTubeId(url);
    });
    if (badDay) {
      setActiveTab('live');
      toast.error(`${badDay[1]}: not a valid YouTube link`);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) toast.success('Settings saved');
      else toast.error('Could not save settings');
    } finally {
      setSaving(false);
    }
  }

  function addStateRule() {
    if (!stateToAdd) return;
    if (form.stateShipping.some((r) => r.state === stateToAdd)) {
      toast.error(`${stateToAdd} already has a rule`);
      return;
    }
    setForm((f) => ({
      ...f,
      stateShipping: [
        ...f.stateShipping,
        { state: stateToAdd, enabled: true, pricePerKg: null, defaultShippingCharge: null, freeShippingAbove: null },
      ],
    }));
    setStateToAdd('');
  }

  function updateRule(idx, patch) {
    setForm((f) => ({
      ...f,
      stateShipping: f.stateShipping.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeRule(idx) {
    setForm((f) => ({ ...f, stateShipping: f.stateShipping.filter((_, i) => i !== idx) }));
  }

  function addCountryRule() {
    const country = newCountry.country.trim();
    if (!country) {
      toast.error('Country name is required');
      return;
    }
    if (form.internationalShipping.some((r) => r.country.toLowerCase() === country.toLowerCase())) {
      toast.error(`${country} already has a shipping configuration`);
      return;
    }
    const charge = Math.max(0, Number(newCountry.shippingCharge) || 0);
    const freeAbove = newCountry.freeShippingAbove !== '' ? Math.max(0, Number(newCountry.freeShippingAbove) || 0) : null;
    setForm((f) => ({
      ...f,
      internationalShipping: [
        ...f.internationalShipping,
        {
          country,
          countryCode: newCountry.countryCode.trim().toUpperCase(),
          shippingCharge: charge,
          freeShippingAbove: freeAbove,
          enabled: true,
        },
      ],
    }));
    setNewCountry({ country: '', countryCode: '', shippingCharge: '', freeShippingAbove: '' });
  }

  function updateCountryRule(idx, patch) {
    setForm((f) => ({
      ...f,
      internationalShipping: f.internationalShipping.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeCountryRule(idx) {
    setForm((f) => ({
      ...f,
      internationalShipping: f.internationalShipping.filter((_, i) => i !== idx),
    }));
  }

  function addWholesaleTier() {
    const min = Number(newTier.minQty);
    const val = Number(newTier.discountValue);
    if (!min || min < 1) {
      toast.error('Minimum quantity must be at least 1');
      return;
    }
    if (!val || val <= 0) {
      toast.error('Discount value must be greater than 0');
      return;
    }
    const max = newTier.maxQty !== '' ? Number(newTier.maxQty) : null;
    if (max !== null && max < min) {
      toast.error('Maximum quantity must be greater than or equal to minimum quantity');
      return;
    }
    setForm((f) => ({
      ...f,
      wholesaleTiers: [
        ...f.wholesaleTiers,
        {
          minQty: min,
          maxQty: max,
          discountType: newTier.discountType,
          discountValue: val,
          description:
            newTier.description.trim() ||
            `${val}${newTier.discountType === 'percentage' ? '%' : '₹'} off on ${min}${max ? `-${max}` : '+'} pieces`,
        },
      ].sort((a, b) => a.minQty - b.minQty),
    }));
    setNewTier({ minQty: '', maxQty: '', discountType: 'percentage', discountValue: '', description: '' });
  }

  function updateWholesaleTier(idx, patch) {
    setForm((f) => ({
      ...f,
      wholesaleTiers: f.wholesaleTiers.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    }));
  }

  function removeWholesaleTier(idx) {
    setForm((f) => ({
      ...f,
      wholesaleTiers: f.wholesaleTiers.filter((_, i) => i !== idx),
    }));
  }

  function updateLive(day, patch) {
    setForm((f) => ({
      ...f,
      liveStreams: { ...f.liveStreams, [day]: { ...f.liveStreams[day], ...patch } },
    }));
  }

  function addTrustBenefit() {
    const title = newBenefit.title.trim();
    if (!title) {
      toast.error('Benefit title is required');
      return;
    }
    setForm((f) => ({
      ...f,
      trustBenefits: [...(f.trustBenefits || []), { title, icon: newBenefit.icon, enabled: true }],
    }));
    setNewBenefit({ title: '', icon: 'shield-check' });
  }

  function updateTrustBenefit(idx, patch) {
    setForm((f) => ({
      ...f,
      trustBenefits: (f.trustBenefits || []).map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));
  }

  function removeTrustBenefit(idx) {
    setForm((f) => ({
      ...f,
      trustBenefits: (f.trustBenefits || []).filter((_, i) => i !== idx),
    }));
  }

  const numOrNull = (v) => (v === '' ? null : Number(v));

  if (!form) {
    return (
      <div className="max-w-5xl w-full py-12 text-center text-sm text-[#777078]">
        Loading store settings…
      </div>
    );
  }

  const availableStates = INDIAN_STATES.filter((s) => !form.stateShipping.some((r) => r.state === s));

  return (
    <div className="max-w-5xl w-full pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#292329]">
            Store <span className="text-[#871C45]">Settings</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#777078] mt-1">
            Manage your brand identity, footer, banners, shipping rules, wholesale offers, and SEO in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="btn-primary text-xs sm:text-sm px-5 py-2.5 shrink-0 disabled:opacity-60"
        >
          <Save size={15} />
          <span>{saving ? 'Saving…' : 'Save Settings'}</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div
        className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 border-b border-[#EDE7E8]"
        role="tablist"
        aria-label="Settings sections"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-xs sm:text-[13px] font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-[#871C45] text-white border-[#871C45] shadow-[0_6px_16px_-6px_rgba(135,28,69,0.45)]'
                  : 'bg-white text-[#292329] border-[#EDE7E8] hover:border-[#D5A64A] hover:text-[#871C45]'
              }`}
            >
              <Icon size={14} className={active ? 'text-[#F1D79B]' : 'text-[#AE7C28]'} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* ───────── TAB 1: BRAND & FOOTER ───────── */}
        {activeTab === 'brand' && (
          <>
            <SectionCard
              title="Store Identity"
              description="Core store name, tagline, and social handles shown across the site header and footer."
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Store Name</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.storeName || ''}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    placeholder="ZIA TRENDS"
                  />
                </div>
                <div>
                  <FieldLabel>Tagline</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.tagline || ''}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="Let's Set the Trend!"
                  />
                </div>
                <div>
                  <FieldLabel hint="Include country code, e.g. 919500381414">WhatsApp Number</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.whatsapp || ''}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="919500381414"
                  />
                </div>
                <div>
                  <FieldLabel>Instagram Handle</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.instagram || ''}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    placeholder="@ziatrends"
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Footer & Contact Details"
              description="Displayed dynamically in the website Footer and the About Us contact card."
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Display Phone Number</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.phone || ''}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 9500381414"
                  />
                </div>
                <div>
                  <FieldLabel>Contact Email</FieldLabel>
                  <input
                    type="email"
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.email || ''}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jaiwomensworld@gmail.com"
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Store Address</FieldLabel>
                <input
                  className="zia-input w-full px-3.5 py-2.5 text-sm"
                  value={form.address || ''}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="24, Chengam Road, 2nd Street, Tiruvannamalai, Tamil Nadu – 606601, India."
                />
              </div>
              <div>
                <FieldLabel>Footer Brand Description</FieldLabel>
                <textarea
                  rows={3}
                  className="zia-input w-full px-3.5 py-2.5 text-sm resize-none"
                  value={form.footerDescription || ''}
                  onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
                />
              </div>
            </SectionCard>
          </>
        )}

        {/* ───────── TAB 2: HOME BANNER & ABOUT ───────── */}
        {activeTab === 'content' && (
          <>
            <SectionCard
              title="Homepage Brand Story Banner (40vh)"
              description="Controls the rounded full-width editorial banner on the homepage. Update the background image URL anytime."
            >
              {form.aboutBanner?.image && (
                <div className="relative h-44 w-full rounded-[14px] overflow-hidden border border-[#EDE7E8]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.aboutBanner.image}
                    alt="About banner preview"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-center px-6"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(41,14,26,0.78) 0%, rgba(135,28,69,0.5) 55%, rgba(41,14,26,0.2) 100%)',
                    }}
                  >
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#F1D79B] font-semibold">
                      {form.aboutBanner.eyebrow}
                    </span>
                    <p className="text-lg sm:text-xl font-bold text-white mt-1 max-w-md leading-snug">
                      {form.aboutBanner.heading}{' '}
                      <span className="text-[#F1D79B]">{form.aboutBanner.highlight}</span>
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Eyebrow Label</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutBanner?.eyebrow || ''}
                    onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, eyebrow: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel hint="Use a /public path or full https:// URL">Background Image URL</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    placeholder="/images/hero/hero-model.jpg"
                    value={form.aboutBanner?.image || ''}
                    onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, image: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Heading</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutBanner?.heading || ''}
                    onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, heading: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Highlight Text</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutBanner?.highlight || ''}
                    onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, highlight: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Button Text</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutBanner?.ctaText || ''}
                    onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, ctaText: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Button Link</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutBanner?.ctaHref || ''}
                    onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, ctaHref: e.target.value } })}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Banner Description</FieldLabel>
                <textarea
                  rows={3}
                  className="zia-input w-full px-3.5 py-2.5 text-sm resize-none"
                  value={form.aboutBanner?.description || ''}
                  onChange={(e) => setForm({ ...form, aboutBanner: { ...form.aboutBanner, description: e.target.value } })}
                />
              </div>
            </SectionCard>

            <SectionCard
              title="About Us Page (/about)"
              description="Dynamic copy displayed on your Our Story / About page."
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <FieldLabel>Hero Eyebrow</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutPage?.eyebrow || ''}
                    onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, eyebrow: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Hero Heading</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutPage?.heading || ''}
                    onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, heading: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Hero Highlight</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutPage?.highlight || ''}
                    onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, highlight: e.target.value } })}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Hero Intro</FieldLabel>
                <textarea
                  rows={2}
                  className="zia-input w-full px-3.5 py-2.5 text-sm resize-none"
                  value={form.aboutPage?.intro || ''}
                  onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, intro: e.target.value } })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Story Heading</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutPage?.storyHeading || ''}
                    onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, storyHeading: e.target.value } })}
                  />
                </div>
                <div>
                  <FieldLabel>Story Highlight Word</FieldLabel>
                  <input
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.aboutPage?.storyHighlight || ''}
                    onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, storyHighlight: e.target.value } })}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Story Paragraph 1</FieldLabel>
                <textarea
                  rows={3}
                  className="zia-input w-full px-3.5 py-2.5 text-sm resize-none"
                  value={form.aboutPage?.storyParagraph1 || ''}
                  onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, storyParagraph1: e.target.value } })}
                />
              </div>
              <div>
                <FieldLabel>Story Paragraph 2</FieldLabel>
                <textarea
                  rows={3}
                  className="zia-input w-full px-3.5 py-2.5 text-sm resize-none"
                  value={form.aboutPage?.storyParagraph2 || ''}
                  onChange={(e) => setForm({ ...form, aboutPage: { ...form.aboutPage, storyParagraph2: e.target.value } })}
                />
              </div>
            </SectionCard>
          </>
        )}

        {/* ───────── TAB 3: SHIPPING ───────── */}
        {activeTab === 'shipping' && (
          <>
            <SectionCard
              title="Default Shipping (All States)"
              description="Applies to every state without a custom rule below. Total weight = pieces × weight per piece."
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel hint="e.g. 250g × 3 pcs = 750g (rounds up to 1kg)">Weight per Piece (grams)</FieldLabel>
                  <input
                    type="number"
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.weightPerPiece ?? 0}
                    onChange={(e) => setForm({ ...form, weightPerPiece: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <FieldLabel>Price per Kg (₹)</FieldLabel>
                  <input
                    type="number"
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.pricePerKg ?? 0}
                    onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <FieldLabel hint="Fallback when weight or price/kg is 0">Default Shipping Charge (₹)</FieldLabel>
                  <input
                    type="number"
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.defaultShippingCharge ?? 0}
                    onChange={(e) => setForm({ ...form, defaultShippingCharge: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <FieldLabel hint="Enter 0 to disable free shipping">Free Shipping Above (₹)</FieldLabel>
                  <input
                    type="number"
                    className="zia-input w-full px-3.5 py-2.5 text-sm"
                    value={form.freeShippingAbove ?? 0}
                    onChange={(e) => setForm({ ...form, freeShippingAbove: Number(e.target.value) })}
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="State-wise Shipping Overrides"
              description="Override default rates for specific Indian states, or untick Deliver to block orders there."
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  className="zia-input flex-1 px-3.5 py-2.5 text-sm"
                  value={stateToAdd}
                  onChange={(e) => setStateToAdd(e.target.value)}
                >
                  <option value="">Select a state…</option>
                  {availableStates.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addStateRule}
                  disabled={!stateToAdd}
                  className="btn-primary text-xs sm:text-sm px-4 py-2.5 shrink-0 disabled:opacity-50"
                >
                  <Plus size={15} />
                  <span>Add State</span>
                </button>
              </div>

              {form.stateShipping.length === 0 ? (
                <p className="text-xs text-[#777078]">No state overrides yet. All states use default shipping.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="zia-table min-w-[520px]">
                    <thead>
                      <tr>
                        <th>State</th>
                        <th>Deliver</th>
                        <th>₹ / kg</th>
                        <th>Flat ₹</th>
                        <th>Free above ₹</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {form.stateShipping.map((r, idx) => (
                        <tr key={r.state} style={{ opacity: r.enabled === false ? 0.6 : 1 }}>
                          <td className="font-medium whitespace-nowrap">{r.state}</td>
                          <td>
                            <input
                              type="checkbox"
                              checked={r.enabled !== false}
                              onChange={(e) => updateRule(idx, { enabled: e.target.checked })}
                            />
                          </td>
                          {['pricePerKg', 'defaultShippingCharge', 'freeShippingAbove'].map((field) => (
                            <td key={field}>
                              <input
                                type="number"
                                min="0"
                                placeholder="default"
                                disabled={r.enabled === false}
                                className="zia-input w-24 px-2.5 py-1.5 text-xs disabled:bg-[#FAF8F9]"
                                value={r[field] ?? ''}
                                onChange={(e) => updateRule(idx, { [field]: numOrNull(e.target.value) })}
                              />
                            </td>
                          ))}
                          <td>
                            <button type="button" onClick={() => removeRule(idx)} className="text-[#871C45] hover:text-[#C03945] p-1" title="Remove rule">
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="International Shipping"
              description="Configure international destinations, shipping charges, and checkout payment availability."
              action={
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#292329] shrink-0">
                  <input
                    type="checkbox"
                    checked={form.internationalShippingEnabled}
                    onChange={(e) => setForm({ ...form, internationalShippingEnabled: e.target.checked })}
                    className="w-4 h-4 accent-[#871C45]"
                  />
                  Enable International
                </label>
              }
            >
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-[#292329]">
                <input
                  type="checkbox"
                  checked={form.internationalPaymentEnabled}
                  onChange={(e) => setForm({ ...form, internationalPaymentEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#871C45]"
                />
                Enable International Payment method at checkout
              </label>

              <div className="p-4 bg-[#FAF8F9] rounded-[12px] border border-[#EDE7E8] space-y-3">
                <span className="text-[11px] font-bold text-[#871C45] uppercase tracking-[0.14em] block">
                  Add Country Destination
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <input
                    placeholder="Country Name *"
                    className="zia-input px-3 py-2 text-xs"
                    value={newCountry.country}
                    onChange={(e) => setNewCountry({ ...newCountry, country: e.target.value })}
                  />
                  <input
                    placeholder="Code (e.g. US, AE)"
                    className="zia-input px-3 py-2 text-xs uppercase"
                    value={newCountry.countryCode}
                    onChange={(e) => setNewCountry({ ...newCountry, countryCode: e.target.value })}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Charge (₹) *"
                    className="zia-input px-3 py-2 text-xs"
                    value={newCountry.shippingCharge}
                    onChange={(e) => setNewCountry({ ...newCountry, shippingCharge: e.target.value })}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Free Above (₹)"
                    className="zia-input px-3 py-2 text-xs"
                    value={newCountry.freeShippingAbove}
                    onChange={(e) => setNewCountry({ ...newCountry, freeShippingAbove: e.target.value })}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={addCountryRule}
                    disabled={!newCountry.country.trim()}
                    className="btn-primary text-xs px-4 py-2 disabled:opacity-50"
                  >
                    <Plus size={14} /> Add Country
                  </button>
                </div>
              </div>

              {form.internationalShipping.length === 0 ? (
                <p className="text-xs text-[#777078]">No international destinations configured yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="zia-table min-w-[560px]">
                    <thead>
                      <tr>
                        <th>Country</th>
                        <th>Code</th>
                        <th>Deliver</th>
                        <th>Charge (₹)</th>
                        <th>Free Above (₹)</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {form.internationalShipping.map((r, idx) => (
                        <tr key={r.country} style={{ opacity: r.enabled === false ? 0.6 : 1 }}>
                          <td className="font-medium whitespace-nowrap">{r.country}</td>
                          <td className="uppercase text-[#777078]">{r.countryCode || '-'}</td>
                          <td>
                            <input
                              type="checkbox"
                              checked={r.enabled !== false}
                              onChange={(e) => updateCountryRule(idx, { enabled: e.target.checked })}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              disabled={r.enabled === false}
                              className="zia-input w-28 px-2.5 py-1.5 text-xs"
                              value={r.shippingCharge ?? ''}
                              onChange={(e) => updateCountryRule(idx, { shippingCharge: Math.max(0, Number(e.target.value) || 0) })}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              placeholder="No free shipping"
                              disabled={r.enabled === false}
                              className="zia-input w-28 px-2.5 py-1.5 text-xs"
                              value={r.freeShippingAbove ?? ''}
                              onChange={(e) => updateCountryRule(idx, { freeShippingAbove: numOrNull(e.target.value) })}
                            />
                          </td>
                          <td>
                            <button type="button" onClick={() => removeCountryRule(idx)} className="text-[#871C45] hover:text-[#C03945] p-1" title="Remove country">
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>
          </>
        )}

        {/* ───────── TAB 4: WHOLESALE ───────── */}
        {activeTab === 'wholesale' && (
          <SectionCard
            title="Wholesale / Bulk Quantity Discounts"
            description="Reward customers automatically with quantity-based discount tiers when ordering multiple pieces."
            action={
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#292329] shrink-0">
                <input
                  type="checkbox"
                  checked={form.wholesaleDiscountsEnabled}
                  onChange={(e) => setForm({ ...form, wholesaleDiscountsEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#871C45]"
                />
                Enable Wholesale Discounts
              </label>
            }
          >
            <div className="p-4 bg-[#FAF8F9] rounded-[12px] border border-[#EDE7E8] space-y-3">
              <span className="text-[11px] font-bold text-[#871C45] uppercase tracking-[0.14em] block">
                Add Discount Tier
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="number"
                  min="1"
                  placeholder="Min Qty *"
                  className="zia-input px-3 py-2 text-xs"
                  value={newTier.minQty}
                  onChange={(e) => setNewTier({ ...newTier, minQty: e.target.value })}
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Max Qty (blank = ∞)"
                  className="zia-input px-3 py-2 text-xs"
                  value={newTier.maxQty}
                  onChange={(e) => setNewTier({ ...newTier, maxQty: e.target.value })}
                />
                <select
                  className="zia-input px-3 py-2 text-xs"
                  value={newTier.discountType}
                  onChange={(e) => setNewTier({ ...newTier, discountType: e.target.value })}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
                <input
                  type="number"
                  min="1"
                  placeholder="Value *"
                  className="zia-input px-3 py-2 text-xs"
                  value={newTier.discountValue}
                  onChange={(e) => setNewTier({ ...newTier, discountValue: e.target.value })}
                />
                <input
                  placeholder="Label (optional)"
                  className="zia-input px-3 py-2 text-xs"
                  value={newTier.description}
                  onChange={(e) => setNewTier({ ...newTier, description: e.target.value })}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addWholesaleTier}
                  disabled={!newTier.minQty || !newTier.discountValue}
                  className="btn-primary text-xs px-4 py-2 disabled:opacity-50"
                >
                  <Plus size={14} /> Add Tier
                </button>
              </div>
            </div>

            {form.wholesaleTiers.length === 0 ? (
              <p className="text-xs text-[#777078]">No wholesale discount tiers configured yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="zia-table min-w-[560px]">
                  <thead>
                    <tr>
                      <th>Min Qty</th>
                      <th>Max Qty</th>
                      <th>Type</th>
                      <th>Discount</th>
                      <th>Description</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {form.wholesaleTiers.map((t, idx) => (
                      <tr key={idx}>
                        <td>
                          <input
                            type="number"
                            min="1"
                            className="zia-input w-20 px-2.5 py-1.5 text-xs"
                            value={t.minQty}
                            onChange={(e) => updateWholesaleTier(idx, { minQty: Math.max(1, Number(e.target.value) || 1) })}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            placeholder="Unlimited"
                            className="zia-input w-24 px-2.5 py-1.5 text-xs"
                            value={t.maxQty ?? ''}
                            onChange={(e) => updateWholesaleTier(idx, { maxQty: numOrNull(e.target.value) })}
                          />
                        </td>
                        <td>
                          <select
                            className="zia-input px-2.5 py-1.5 text-xs"
                            value={t.discountType}
                            onChange={(e) => updateWholesaleTier(idx, { discountType: e.target.value })}
                          >
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed (₹)</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            className="zia-input w-24 px-2.5 py-1.5 text-xs"
                            value={t.discountValue}
                            onChange={(e) => updateWholesaleTier(idx, { discountValue: Math.max(1, Number(e.target.value) || 0) })}
                          />
                        </td>
                        <td>
                          <input
                            className="zia-input w-full min-w-[140px] px-2.5 py-1.5 text-xs"
                            value={t.description || ''}
                            onChange={(e) => updateWholesaleTier(idx, { description: e.target.value })}
                          />
                        </td>
                        <td>
                          <button type="button" onClick={() => removeWholesaleTier(idx)} className="text-[#871C45] hover:text-[#C03945] p-1" title="Remove tier">
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        )}

        {/* ───────── TAB 5: TRUST BENEFITS ───────── */}
        {activeTab === 'trust' && (
          <SectionCard
            title="Product Trust Benefits Strip"
            description="Manage the horizontal trust badges displayed on the Product Details page (up to 8 items)."
          >
            <div className="p-4 bg-[#FAF8F9] rounded-[12px] border border-[#EDE7E8]">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6">
                  <FieldLabel>Benefit Title</FieldLabel>
                  <input
                    placeholder="e.g. Fast Pan-India Delivery"
                    className="zia-input w-full px-3.5 py-2 text-xs"
                    value={newBenefit.title}
                    onChange={(e) => setNewBenefit({ ...newBenefit, title: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-4">
                  <FieldLabel>Icon</FieldLabel>
                  <select
                    className="zia-input w-full px-3.5 py-2 text-xs"
                    value={newBenefit.icon}
                    onChange={(e) => setNewBenefit({ ...newBenefit, icon: e.target.value })}
                  >
                    {TRUST_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={addTrustBenefit}
                    disabled={!newBenefit.title.trim() || (form.trustBenefits || []).length >= 8}
                    className="btn-primary w-full text-xs py-2 px-3 disabled:opacity-50"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {(form.trustBenefits || []).map((b, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-3 rounded-[12px] border border-[#EDE7E8] bg-white"
                  style={{ opacity: b.enabled === false ? 0.6 : 1 }}
                >
                  <input
                    type="checkbox"
                    checked={b.enabled !== false}
                    onChange={(e) => updateTrustBenefit(idx, { enabled: e.target.checked })}
                    className="w-4 h-4 accent-[#871C45]"
                    title="Show / Hide"
                  />
                  <input
                    className="zia-input flex-1 min-w-[160px] px-3 py-2 text-xs"
                    value={b.title}
                    onChange={(e) => updateTrustBenefit(idx, { title: e.target.value })}
                  />
                  <select
                    className="zia-input w-44 px-3 py-2 text-xs"
                    value={b.icon || 'shield-check'}
                    onChange={(e) => updateTrustBenefit(idx, { icon: e.target.value })}
                  >
                    {TRUST_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeTrustBenefit(idx)}
                    className="text-[#871C45] hover:text-[#C03945] p-1.5"
                    title="Remove benefit"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* ───────── TAB 6: YOUTUBE LIVE ───────── */}
        {activeTab === 'live' && (
          <SectionCard
            title="YouTube Live Streams"
            description="Paste YouTube live or video links for each day. Leave blank to hide that day on the website."
          >
            <div className="space-y-4">
              {LIVE_DAYS.map(([day, label]) => {
                const url = form.liveStreams[day].url;
                const invalid = url.trim() && !getYouTubeId(url);
                return (
                  <div key={day} className="rounded-[12px] border border-[#EDE7E8] bg-[#FAF8F9]/60 p-4 space-y-2.5">
                    <span className="text-xs font-bold text-[#871C45] uppercase tracking-[0.1em] block">
                      {label}
                    </span>
                    <input
                      className="zia-input w-full px-3.5 py-2 text-sm"
                      placeholder="Title (optional), e.g. Saree Collection Live – 8 PM"
                      value={form.liveStreams[day].title}
                      onChange={(e) => updateLive(day, { title: e.target.value })}
                    />
                    <input
                      className={`zia-input w-full px-3.5 py-2 text-sm ${invalid ? 'border-[#C03945]' : ''}`}
                      placeholder="https://www.youtube.com/live/XXXXXXXXXXX"
                      value={url}
                      onChange={(e) => updateLive(day, { url: e.target.value })}
                    />
                    {invalid && <p className="text-xs text-[#C03945]">Not a valid YouTube link.</p>}
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

        {/* ───────── TAB 7: SEO ───────── */}
        {activeTab === 'seo' && (
          <SectionCard
            title="Search Engine Optimization (SEO)"
            description="Default title and description used by Google and social media link previews."
          >
            <div>
              <FieldLabel>SEO Title</FieldLabel>
              <input
                className="zia-input w-full px-3.5 py-2.5 text-sm"
                value={form.seoTitle || ''}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                placeholder="ZIA TRENDS | Let's Set the Trend! — Luxury Ethnic Fashion Boutique"
              />
            </div>
            <div>
              <FieldLabel>SEO Description</FieldLabel>
              <textarea
                rows={4}
                className="zia-input w-full px-3.5 py-2.5 text-sm resize-none"
                value={form.seoDescription || ''}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                placeholder="Discover luxury ethnic fashion at ZIA TRENDS..."
              />
            </div>
          </SectionCard>
        )}

        {/* Sticky Bottom Save Bar */}
        <div className="fixed bottom-4 left-4 right-4 lg:left-[calc(16rem+1.5rem)] lg:right-6 z-30 flex items-center justify-between gap-4 bg-white/95 backdrop-blur-md border border-[#EDE7E8] rounded-[14px] px-5 py-3 shadow-[0_12px_30px_-10px_rgba(41,35,41,0.18)] max-w-5xl">
          <p className="text-xs text-[#777078] hidden sm:block">
            Editing <strong className="text-[#871C45]">{TABS.find((t) => t.id === activeTab)?.label}</strong> — remember to save your changes.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary text-xs sm:text-sm px-6 py-2.5 ml-auto disabled:opacity-60"
          >
            <Save size={15} />
            <span>{saving ? 'Saving…' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
