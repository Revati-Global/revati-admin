import React from 'react';
import {
  Menu,
  LogOut,
  ExternalLink,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const routeTitles = {
  '/': 'Dashboard Overview',
  '/categories': 'Product Categories',
  '/products': 'Heating & HVAC Systems',
  '/blogs': 'Articles & Technical Blogs',
  '/solutions': 'Engineering Solutions',
  '/services': 'Engineering Solutions',
  '/applications': 'Industry Applications',
  '/industries': 'Industry Applications',
  '/projects': 'Projects & References',
  '/downloads': 'Brochures & Technical Datasheets',
  '/banners': 'Hero Banners & Visual Media',
  '/features': 'Core Enterprise Features',
  '/pages': 'Static Pages & Corporate Content',
  '/faqs': 'Frequently Asked Questions',
  '/enquiries': 'Customer Enquiries & RFQs',
  '/inquiries': 'Customer Enquiries & RFQs',
  '/subscribers': 'Newsletter Subscribers',
  '/users': 'Users & Role Management',
  '/settings': 'Company & Site Settings',
  '/cleanup': 'Data Cleanup & Storage Maintenance',
};

export function Topbar({ setMobileOpen }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const currentTitle = routeTitles[location.pathname] || 'Management Portal';

  return (
    <header className="h-16 sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#D9DDE3] px-3 sm:px-6 flex items-center justify-between gap-2 transition-colors shadow-sm">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:text-[#645394] hover:bg-[#F2F1F5] border border-[#D9DDE3]/70 lg:hidden transition shrink-0 active:scale-95"
          title="Open Navigation"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Current Section Title */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-4 w-1.5 rounded-full bg-[#645394] shrink-0" />
          <h2 className="text-sm sm:text-base font-bold text-[#35313B] tracking-tight truncate font-heading">
            {currentTitle}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* View live public site */}
        <a
          href={import.meta.env.VITE_SITE_URL || "https://revatiglobal.com"}
          target="_blank"
          rel="noreferrer"
          className="min-w-[38px] min-h-[38px] flex items-center justify-center sm:justify-start gap-2 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-[#645394] bg-[#645394]/10 hover:bg-[#645394]/15 border border-[#645394]/25 rounded-xl transition shadow-sm"
          title="Open Live Website"
        >
          <Globe className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#645394]" />
          <span className="hidden sm:inline">Live Website</span>
          <ExternalLink className="hidden sm:inline w-3 h-3 text-[#645394]" />
        </a>

        {/* Dynamic User Capsule */}
        <div className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-[#F2F1F5] border border-[#D9DDE3] text-xs">
          <div className="w-7 h-7 sm:w-6 sm:h-6 rounded-lg bg-[#645394] flex items-center justify-center text-white font-bold text-[10px] shadow-sm font-mono shrink-0">
            {user?.name ? user.name[0].toUpperCase() : 'R'}
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-bold text-[#35313B] leading-tight max-w-[120px] truncate">
              {user?.name || 'Administrator'}
            </span>
            <span className="text-[10px] text-[#645394] font-semibold uppercase font-mono">
              {user?.role || 'Admin'}
            </span>
          </div>
        </div>

        {/* Logout Action */}
        <button
          type="button"
          onClick={logout}
          className="min-w-[38px] min-h-[38px] flex items-center justify-center gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#524378] hover:text-white bg-[#F2F1F5] hover:bg-[#524378] border border-[#D9DDE3] transition shadow-sm active:scale-95"
          title="Sign out of portal"
          aria-label="Sign Out"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
