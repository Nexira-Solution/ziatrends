'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, MessageCircle } from 'lucide-react';

function AccordionSection({ id, title, openSection, onToggle, children }) {
  const isOpen = openSection === id;
  return (
    <div className="border-b border-[#EDE7E8] sm:border-0">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full flex items-center justify-between py-4 sm:py-0 sm:mb-4 sm:pointer-events-none sm:cursor-default"
      >
        <span className="font-heading font-semibold text-xs tracking-[0.2em] uppercase text-[#871C45]">
          {title}
        </span>
        <ChevronDown
          size={14}
          className="sm:hidden transition-transform duration-200 text-[#D5A64A]"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      <div className={`${isOpen ? 'block' : 'hidden'} sm:!block pb-4 sm:pb-0`}>
        {children}
      </div>
    </div>
  );
}

export default function FooterLinks({
  categories = [],
  navLinks = [],
  supportLinks = [],
  phoneDigits,
}) {
  const [openSection, setOpenSection] = useState(null);
  const toggle = (id) => setOpenSection((prev) => (prev === id ? null : id));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 sm:gap-8">
      {/* Categories */}
      <div>
        <AccordionSection id="categories" title="Collections" openSection={openSection} onToggle={toggle}>
          <ul className="space-y-2.5 text-sm text-[#777078]">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/category/${cat.slug}`}
                  className="hover:text-[#871C45] hover:translate-x-0.5 inline-block transition-all"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/products"
                className="text-[#871C45] hover:text-[#681332] font-semibold inline-block transition-colors text-xs tracking-[0.12em] uppercase mt-1"
              >
                View All &rarr;
              </Link>
            </li>
          </ul>
        </AccordionSection>
      </div>

      {/* Explore */}
      <div>
        <AccordionSection id="explore" title="Explore" openSection={openSection} onToggle={toggle}>
          <ul className="space-y-2.5 text-sm text-[#777078]">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="hover:text-[#871C45] hover:translate-x-0.5 inline-block transition-all"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </AccordionSection>
      </div>

      {/* Customer Care */}
      <div>
        <AccordionSection id="care" title="Customer Care" openSection={openSection} onToggle={toggle}>
          <ul className="space-y-2.5 text-sm text-[#777078]">
            {supportLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="hover:text-[#871C45] hover:translate-x-0.5 inline-block transition-all"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <a
                href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent('Hi ZIA TRENDS, I have an enquiry.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#871C45] hover:bg-[#681332] text-white text-xs font-semibold tracking-wide transition-colors border border-[#871C45] hover:border-[#D5A64A]"
              >
                <MessageCircle size={13} />
                <span>WhatsApp Care</span>
              </a>
            </li>
          </ul>
        </AccordionSection>
      </div>
    </div>
  );
}
