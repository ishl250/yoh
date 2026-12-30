import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, LogIn, Mail, MapPin, Menu, Phone, UserPlus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import type { WebsiteSettings } from '../../types';
import { BrandLogo } from '../common/UI';
import { PWAInstallButton } from '../common/PWAComponents';

export function PublicLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const [oppOpen, setOppOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const oppRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiRequest<WebsiteSettings>('/settings')
      .then(setSettings)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setOppOpen(false);
    setMoreOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (oppRef.current && !oppRef.current.contains(e.target as Node)) {
        setOppOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const dashboardHref =
    user?.role === 'DISTRICT_SUPER_ADMIN'
      ? '/district-admin'
      : user?.role === 'SECTOR_ADMIN'
      ? '/sector-admin'
      : '/member';

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    `px-2.5 xl:px-3 py-1.5 text-[13.5px] xl:text-sm font-medium whitespace-nowrap shrink-0 rounded-md transition-colors ${
      isActive
        ? 'bg-[#1B7A3D] text-white'
        : 'text-[#0A2B4C] hover:text-[#1B7A3D] hover:bg-[#E8F3EC]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F5] text-[#1F2937]">
      {/* Slim District Utility Bar matching reference */}
      <div className="bg-[#0A2B4C] text-white text-[11.5px] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate text-white/90">
            <MapPin className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
            <span className="truncate">
              Musanze District <span className="opacity-50 mx-1">|</span> Murambi Sector (MYON)
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-5 shrink-0 text-white/90">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Phone className="w-3 h-3 text-[#4ADE80]" />
              {settings?.contactPhone || '+250 788 000 142'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3 h-3 text-[#4ADE80]" />
              {settings?.contactEmail || 'info@dyeoths.rw'}
            </span>
            <PWAInstallButton variant="utility" />
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#DDE5E0] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo size="md" />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkCls}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkCls}>
              About Us
            </NavLink>
            <div className="relative" ref={oppRef}>
              <button
                type="button"
                onClick={() => {
                  setOppOpen((v) => !v);
                  setMoreOpen(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 text-[13.5px] xl:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  location.pathname.startsWith('/opportunities') ||
                  location.pathname === '/training' ||
                  location.pathname === '/mentorship'
                    ? 'bg-[#1B7A3D] text-white'
                    : 'text-[#0A2B4C] hover:text-[#1B7A3D] hover:bg-[#E8F3EC]'
                }`}
                aria-expanded={oppOpen}
                aria-haspopup="menu"
              >
                Opportunities
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${oppOpen ? 'rotate-180' : ''}`} />
              </button>
              {oppOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2.5 w-52 bg-white border border-[#DDE5E0] rounded-xl shadow-lg py-1.5 z-50"
                >
                  <Link
                    to="/opportunities"
                    role="menuitem"
                    className={`block px-4 py-2 text-sm hover:bg-[#E8F3EC] hover:text-[#0B4D26] ${
                      location.pathname.startsWith('/opportunities')
                        ? 'font-semibold text-[#0B4D26] bg-[#E8F3EC]/60'
                        : 'text-[#0A2B4C]'
                    }`}
                  >
                    All Opportunities
                  </Link>
                  <Link
                    to="/training"
                    role="menuitem"
                    className={`block px-4 py-2 text-sm hover:bg-[#E8F3EC] hover:text-[#0B4D26] ${
                      location.pathname === '/training'
                        ? 'font-semibold text-[#0B4D26] bg-[#E8F3EC]/60'
                        : 'text-[#0A2B4C]'
                    }`}
                  >
                    Training
                  </Link>
                  <Link
                    to="/mentorship"
                    role="menuitem"
                    className={`block px-4 py-2 text-sm hover:bg-[#E8F3EC] hover:text-[#0B4D26] ${
                      location.pathname === '/mentorship'
                        ? 'font-semibold text-[#0B4D26] bg-[#E8F3EC]/60'
                        : 'text-[#0A2B4C]'
                    }`}
                  >
                    Mentorship
                  </Link>
                </div>
              )}
            </div>
            <NavLink to="/cv-builder" className={navLinkCls}>
              CV Builder
            </NavLink>
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setOppOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 text-[13.5px] xl:text-sm font-medium text-[#0A2B4C] hover:text-[#1B7A3D] hover:bg-[#E8F3EC] rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                aria-expanded={moreOpen}
              >
                More
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2.5 w-52 bg-white border border-[#DDE5E0] rounded-xl shadow-lg py-1.5 z-50">
                  <Link to="/entrepreneurship" className="block px-4 py-2 text-sm text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26]">
                    Entrepreneurship
                  </Link>
                  <Link to="/request-employees" className="block px-4 py-2 text-sm text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26]">
                    Request Employees
                  </Link>
                  <Link to="/become-partner" className="block px-4 py-2 text-sm text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26]">
                    Become a Partner
                  </Link>
                  <Link to="/advertise" className="block px-4 py-2 text-sm text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26]">
                    Advertise With Us
                  </Link>
                  <Link to="/contact" className="block px-4 py-2 text-sm text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26]">
                    Contact
                  </Link>
                </div>
              )}
            </div>
          </nav>

          <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0">
            {user ? (
              <Link
                to={dashboardHref}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0A2B4C] hover:bg-[#123E6B] rounded-lg whitespace-nowrap shrink-0 transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[#0D62A8] bg-white border border-[#0D62A8]/35 hover:bg-[#EBF3FA] rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Join Now
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 text-[#0A2B4C] rounded-lg hover:bg-[#E8F3EC]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-[#DDE5E0] px-4 py-4 space-y-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About Us' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block px-3 py-2 text-sm font-medium text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26] rounded-lg"
              >
                {item.label}
              </Link>
            ))}
            <div>
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[#5B6B7A]">
                Opportunities
              </p>
              <div className="pl-3 space-y-0.5">
                {[
                  { to: '/opportunities', label: 'All Opportunities' },
                  { to: '/training', label: 'Training' },
                  { to: '/mentorship', label: 'Mentorship' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="block px-3 py-2 text-sm font-medium text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26] rounded-lg"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            {[
              { to: '/cv-builder', label: 'CV Builder' },
              { to: '/entrepreneurship', label: 'Entrepreneurship' },
              { to: '/request-employees', label: 'Request Employees' },
              { to: '/become-partner', label: 'Become a Partner' },
              { to: '/advertise', label: 'Advertise With Us' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block px-3 py-2 text-sm font-medium text-[#0A2B4C] hover:bg-[#E8F3EC] hover:text-[#0B4D26] rounded-lg"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-[#DDE5E0] space-y-2.5">
              <PWAInstallButton variant="mobile" />
              <div className="flex gap-2">
                {user ? (
                  <Link
                    to={dashboardHref}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#0A2B4C] rounded-lg"
                  >
                    Open Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-[#0D62A8] border border-[#0D62A8]/40 rounded-lg"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#1B7A3D] rounded-lg"
                    >
                      Join Now
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#061B31] text-white mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <BrandLogo size="lg" dark />
            <p className="text-xs font-semibold text-[#F59E0B] mt-4">
              Together We Grow, Together We Succeed.
            </p>
            <p className="text-sm text-white/75 mt-2.5 leading-relaxed">
              {settings?.footerSummary ||
                'District Youth Employment, Opportunities & Talent Management System connecting youth, employers, and partners across Musanze District.'}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link to="/about" className="hover:text-[#4ADE80]">About Us</Link></li>
              <li><Link to="/opportunities" className="hover:text-[#4ADE80]">Opportunities</Link></li>
              <li><Link to="/cv-builder" className="hover:text-[#4ADE80]">CV Builder</Link></li>
              <li><Link to="/training" className="hover:text-[#4ADE80]">Training Programs</Link></li>
              <li><Link to="/mentorship" className="hover:text-[#4ADE80]">Mentorship</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Services</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link to="/request-employees" className="hover:text-[#4ADE80]">Request Employees</Link></li>
              <li><Link to="/become-partner" className="hover:text-[#4ADE80]">Become a Partner</Link></li>
              <li><Link to="/advertise" className="hover:text-[#4ADE80]">Advertise With Us</Link></li>
              <li><Link to="/entrepreneurship" className="hover:text-[#4ADE80]">Entrepreneurship</Link></li>
              <li><Link to="/contact" className="hover:text-[#4ADE80]">Contact Support</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Contact Us</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                <span>{settings?.contactAddress || 'Musanze District Office, Muhoza Sector, Rwanda'}</span>
              </li>
              <li className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <span>{settings?.contactPhone || '+250 788 000 142'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <span>{settings?.contactEmail || 'info@dyeoths.rw'}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/65">
            <p>© {new Date().getFullYear()} Youth Opportunities Hub (DYEOTHS) · Murambi Youth Opportunity Network</p>
            <p>Connect · Learn · Share · Grow</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
