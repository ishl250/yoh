import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  FileText,
  GraduationCap,
  Handshake,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  User as UserIcon,
  Users,
  X,
  ClipboardList,
  BookOpen,
  Globe,
  History,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

import { BrandLogo } from '../common/UI';
import { PWAInstallButton } from '../common/PWAComponents';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

export function DashboardLayout({ mode }: { mode: 'member' | 'sector' | 'district' }) {
  const { user, unreadNotifications, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const memberNav: NavItem[] = [
    { to: '/member', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/member/profile', label: 'My Profile', icon: UserIcon },
    { to: '/member/cv-builder', label: 'CV Builder', icon: FileText },
    { to: '/member/my-cvs', label: 'My CVs', icon: BookOpen },
    { to: '/member/cover-letters', label: 'Cover Letters', icon: Mail },
    { to: '/opportunities', label: 'Opportunities', icon: Briefcase },
    { to: '/member/applications', label: 'My Applications', icon: ClipboardList },
    { to: '/member/trainings', label: 'Trainings', icon: GraduationCap },
    { to: '/member/mentorship', label: 'Mentorship', icon: MessageSquare },
    { to: '/member/notifications', label: 'Notifications', icon: Bell },
    { to: '/member/settings', label: 'Settings', icon: Settings },
  ];

  const sectorNav: NavItem[] = [
    { to: '/sector-admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/sector-admin/members', label: 'Members', icon: Users },
    { to: '/sector-admin/opportunities', label: 'Opportunities', icon: Briefcase },
    { to: '/sector-admin/applications', label: 'Applications', icon: ClipboardList },
    { to: '/sector-admin/requests', label: 'Employer Requests', icon: Building2 },
    { to: '/sector-admin/trainings', label: 'Trainings', icon: GraduationCap },
    { to: '/sector-admin/mentorship', label: 'Mentorship', icon: MessageSquare },
    { to: '/sector-admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/sector-admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/sector-admin/settings', label: 'Settings', icon: Settings },
  ];

  const districtNav: NavItem[] = [
    { to: '/district-admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/district-admin/sectors', label: 'Sectors', icon: MapPin },
    { to: '/district-admin/administrators', label: 'Sector Admins', icon: Shield },
    { to: '/district-admin/permissions', label: 'Permissions & Roles', icon: Shield },
    { to: '/district-admin/members', label: 'Members', icon: Users },
    { to: '/district-admin/opportunities', label: 'Opportunities', icon: Briefcase },
    { to: '/district-admin/applications', label: 'Applications', icon: ClipboardList },
    { to: '/district-admin/requests', label: 'Incoming Requests', icon: Building2 },
    { to: '/district-admin/advertisements', label: 'Advertisements', icon: Megaphone },
    { to: '/district-admin/partners', label: 'Partners', icon: Handshake },
    { to: '/district-admin/trainings', label: 'Trainings', icon: GraduationCap },
    { to: '/district-admin/mentorship', label: 'Mentorship', icon: MessageSquare },
    { to: '/district-admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/district-admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/district-admin/cms', label: 'Website CMS', icon: Globe },
    { to: '/district-admin/audit-logs', label: 'Audit Logs', icon: History },
    { to: '/district-admin/settings', label: 'System Settings', icon: Settings },
  ];

  const navItems = mode === 'district' ? districtNav : mode === 'sector' ? sectorNav : memberNav;
  const roleLabel =
    mode === 'district'
      ? 'District Super Admin'
      : mode === 'sector'
      ? 'Sector Administrator'
      : 'Member Portal';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A2B4C] text-white w-64">
      <div className="px-4 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link to="/" className="min-w-0">
          <BrandLogo size="sm" dark />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-white/75 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-3 border-b border-white/10 text-xs text-white/70">
        <p className="font-semibold text-white/95 truncate">{user?.fullName || 'Account'}</p>
        <p className="mt-0.5">{roleLabel}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#1B7A3D] text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.label === 'Notifications' && unreadNotifications > 0 && (
                <span className="ml-auto text-xs font-bold tabular-nums bg-white/20 px-1.5 py-0.5 rounded">
                  {unreadNotifications}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
        <PWAInstallButton variant="sidebar" />
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white"
        >
          <Home className="w-4 h-4 shrink-0" />
          Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7F5]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#DDE5E0] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#0A2B4C] hover:bg-[#F4F7F5] rounded-lg"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0A2B4C] truncate">
                {mode === 'district'
                  ? 'Musanze District — Control Panel'
                  : mode === 'sector'
                  ? 'Sector Administration Portal'
                  : 'Youth Opportunities Hub'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {mode === 'member' && (
              <Link
                to="/member/notifications"
                className="relative p-2 text-[#5B6B7A] hover:text-[#0A2B4C] rounded-lg hover:bg-[#F4F7F5]"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#EF4444]" />
                )}
              </Link>
            )}
            <Link
              to="/opportunities"
              className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-semibold text-[#0A2B4C] border border-[#DDE5E0] rounded-lg hover:border-[#0A2B4C] whitespace-nowrap"
            >
              Browse Opportunities
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
