'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, ListTree, ShoppingCart, Boxes, Image as ImageIcon, Sparkles,
  Clapperboard, Star, Ticket, Layers, FileBarChart, Settings as SettingsIcon, Menu, X, LogOut, Ruler,
  ChevronRight, PanelLeftClose, PanelLeftOpen, ExternalLink
} from 'lucide-react';

const NAV = [
  { href: '/admin',            label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/admin/products',   label: 'Products',      icon: Package },
  { href: '/admin/categories', label: 'Categories',    icon: ListTree },
  { href: '/admin/size-charts',label: 'Size Chart',    icon: Ruler },
  { href: '/admin/orders',     label: 'Orders',        icon: ShoppingCart },
  { href: '/admin/inventory',  label: 'Inventory',     icon: Boxes },
  { href: '/admin/combos',     label: 'Combo Offers',  icon: Layers },
  { href: '/admin/banners',    label: 'Banners',       icon: ImageIcon },
  { href: '/admin/reels',      label: 'Shop by Reels', icon: Clapperboard },
  { href: '/admin/reviews',    label: 'Reviews',       icon: Star },
  { href: '/admin/coupons',    label: 'Coupons',       icon: Ticket },
  { href: '/admin/reports',    label: 'Sales Reports', icon: FileBarChart },
  { href: '/admin/cofounder',  label: 'AI Cofounder',  icon: Sparkles },
  { href: '/admin/settings',   label: 'Settings',      icon: SettingsIcon },
];

function getPageTitle(pathname) {
  if (pathname === '/admin') return 'Dashboard';
  const match = NAV.find((n) => n.href !== '/admin' && pathname?.startsWith(n.href));
  if (match) return match.label;
  return 'Admin';
}

export default function AdminShell({ admin, children }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = getPageTitle(pathname);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen flex bg-white text-[#292329]">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden backdrop-blur-[2px]"
          style={{ background: 'rgba(25,15,20,0.35)' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* White Luxury Sidebar */}
      <aside
        className={`fixed z-50 inset-y-0 left-0 h-screen bg-white border-r border-[#EDE7E8] transform transition-all duration-300 lg:translate-x-0 flex flex-col ${
          open ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-[76px] w-64' : 'w-64'}`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 h-[72px] border-b border-[#EDE7E8] shrink-0">
          <Link href="/admin" className={`flex items-center gap-2.5 min-w-0 ${collapsed ? 'lg:justify-center lg:w-full' : ''}`}>
            <div className="relative w-10 h-10 shrink-0">
              <Image src="/logo.png" alt="ZIA TRENDS" fill sizes="40px" className="object-contain" />
            </div>
            <div className={`flex flex-col leading-tight min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="font-heading font-bold text-sm tracking-[0.1em] text-[#871C45] truncate">
                ZIA TRENDS
              </span>
              <span className="text-[9px] tracking-[0.2em] uppercase text-[#AE7C28] font-medium mt-0.5">
                Admin Studio
              </span>
            </div>
          </Link>
          <button
            className="lg:hidden text-[#777078] hover:text-[#871C45] p-1 rounded"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto no-scrollbar">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname?.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                onClick={() => setOpen(false)}
                className={`relative flex items-center gap-3 px-3 py-2.5 text-[13px] rounded-[10px] transition-all ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                } ${
                  active
                    ? 'bg-[#F8EDF1] text-[#871C45] font-semibold'
                    : 'text-[#777078] hover:bg-[#FAF8F9] hover:text-[#292329] font-medium'
                }`}
              >
                {/* Thin metallic gold active indicator */}
                {active && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#D5A64A]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  size={17}
                  strokeWidth={active ? 2 : 1.65}
                  className={active ? 'text-[#871C45] shrink-0' : 'text-[#777078] shrink-0'}
                />
                <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-[#EDE7E8] space-y-1 shrink-0">
          <Link
            href="/"
            target="_blank"
            title={collapsed ? 'View Storefront' : undefined}
            className={`flex items-center gap-3 px-3 py-2 text-[12.5px] font-medium rounded-[10px] text-[#777078] hover:bg-[#FAF8F9] hover:text-[#871C45] transition-colors ${
              collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <ExternalLink size={15} className="text-[#D5A64A] shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>View Storefront</span>
          </Link>

          <button
            onClick={logout}
            title={collapsed ? 'Sign Out' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 text-[12.5px] font-medium w-full rounded-[10px] text-[#C03945] hover:bg-[#F8EDF1] transition-colors ${
              collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <LogOut size={16} className="shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 min-w-0 flex flex-col bg-white transition-all duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'}`}>
        {/* Unified Topbar */}
        <header className="sticky top-0 z-30 h-[72px] flex items-center justify-between px-4 sm:px-6 lg:px-8 bg-white/95 backdrop-blur-sm border-b border-[#EDE7E8]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden text-[#292329] hover:text-[#871C45] p-1.5 rounded-[8px] hover:bg-[#F8EDF1]"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <button
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:flex text-[#777078] hover:text-[#871C45] p-1.5 rounded-[8px] hover:bg-[#F8EDF1] transition-colors"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs sm:text-[13px] min-w-0">
              <span className="hidden sm:inline text-[#777078]">Admin</span>
              <ChevronRight size={13} className="hidden sm:inline text-[#D5A64A]" />
              <span className="font-heading font-semibold text-[#292329] truncate">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {admin?.email && (
              <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#FAF8F9] border border-[#EDE7E8]">
                <span className="w-6 h-6 rounded-full bg-[#871C45] text-white text-[11px] font-semibold flex items-center justify-center uppercase">
                  {(admin.name || admin.email || 'A').charAt(0)}
                </span>
                <span className="text-xs text-[#292329] font-medium max-w-[160px] truncate">
                  {admin.name || admin.email}
                </span>
              </div>
            )}
            <div className="lg:hidden relative w-9 h-9 shrink-0">
              <Image src="/logo.png" alt="ZIA TRENDS" fill sizes="36px" className="object-contain" />
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full flex-1 bg-white text-[#292329]">
          {children}
        </main>
      </div>
    </div>
  );
}
