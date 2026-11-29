import React, { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Kanban,
  UserCheck,
  Clock,
  Activity,
  Building2,
  FileText,
  Banknote,
  Wallet,
  CreditCard,
  Handshake,
  MapPin,
  PhoneCall,
  Shield,
  FileSpreadsheet,
  Settings,
  Menu,
  ChevronLeft,
  Search,
  Bell,
  LogOut,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../store';
import type { UserRole } from '../types';

export const MainLayout: React.FC = () => {
  const {
    currentUser,
    sidebarCollapsed,
    toggleSidebar,
    logout,
    switchRole,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    globalSearchQuery,
    setGlobalSearchQuery,
    leads,
    followUps,
  } = useStore();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const unreadNotifs = notifications.filter((n) => !n.isRead);

  // Derived counts for sidebar badges
  const activeLeadsCount = leads.filter((l) => !['Rejected', 'Lost', 'Disbursed'].includes(l.stage)).length;
  const overdueFollowUpsCount = followUps.filter((f) => {
    if (f.status !== 'Scheduled') return false;
    const schDate = new Date(f.scheduledAt);
    return schDate < new Date() && !f.scheduledAt.startsWith(new Date().toISOString().split('T')[0]);
  }).length;

  const rolesList: UserRole[] = [
    'Super Admin',
    'Manager',
    'Telecaller',
    'Operations',
    'Accounts',
    'Field Staff',
    'Channel Partner',
  ];

  interface NavItem {
    name: string;
    path: string;
    icon: React.ElementType;
    count?: number;
    alert?: boolean;
    badge?: string;
  }

  interface NavGroup {
    group: string;
    items: NavItem[];
  }

  // Navigation Items Grouped by Domain
  const navigationGroups: NavGroup[] = [
    {
      group: 'Overview',
      items: [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Analytics', path: '/analytics', icon: BarChart3, badge: 'Phase 2' },
      ],
    },
    {
      group: 'CRM Core',
      items: [
        { name: 'All Leads', path: '/leads', icon: Users, count: activeLeadsCount },
        { name: 'Loan Pipeline', path: '/pipeline', icon: Kanban },
        { name: 'Customers', path: '/customers', icon: UserCheck },
        {
          name: 'Follow-ups',
          path: '/follow-ups',
          icon: Clock,
          count: overdueFollowUpsCount > 0 ? overdueFollowUpsCount : undefined,
          alert: overdueFollowUpsCount > 0,
        },
        { name: 'Activity Log', path: '/activity', icon: Activity },
      ],
    },
    {
      group: 'Operations',
      items: [
        { name: 'Loan Applications', path: '/applications', icon: FileText, badge: 'Phase 2' },
        { name: 'Lenders & Banks', path: '/lenders', icon: Building2, badge: 'Phase 2' },
        { name: 'Document Vault', path: '/documents', icon: FileSpreadsheet, badge: 'Phase 2' },
        { name: 'Disbursements', path: '/disbursements', icon: Banknote, badge: 'Phase 2' },
      ],
    },
    {
      group: 'Finance & Partners',
      items: [
        { name: 'Commissions', path: '/commissions', icon: Wallet, badge: 'Phase 2' },
        { name: 'Payout Ledger', path: '/payouts', icon: CreditCard, badge: 'Phase 2' },
        { name: 'Channel Partners', path: '/partners', icon: Handshake, badge: 'Phase 2' },
      ],
    },
    {
      group: 'Field & Telecom',
      items: [
        { name: 'Field Attendance', path: '/attendance', icon: MapPin, badge: 'Phase 2' },
        { name: 'Call Tracking', path: '/call-logs', icon: PhoneCall, badge: 'Phase 2' },
      ],
    },
    {
      group: 'Administration',
      items: [
        { name: 'Users & Roles', path: '/users', icon: Shield },
        { name: 'Reports', path: '/reports', icon: BarChart3, badge: 'Phase 2' },
        { name: 'Settings', path: '/settings', icon: Settings },
      ],
    },
  ];

  // Helper for Breadcrumb calculation
  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/leads/')) return 'Lead Details';
    if (path === '/leads') return 'Lead Management';
    if (path === '/pipeline') return 'Loan Pipeline';
    if (path === '/customers') return 'Customer Profiles';
    if (path === '/follow-ups') return 'Follow-up Management';
    if (path === '/activity') return 'Activity Log';
    if (path === '/users') return 'Users & Roles';
    if (path === '/settings') return 'Settings';
    return path.replace('/', '').replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex">
      {/* ======================================================== */}
      {/* 1. Deep Navy Sidebar */}
      {/* ======================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-[#14213D] text-slate-300 transition-all duration-300 flex flex-col ${
          sidebarCollapsed ? 'w-18' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 bg-[#0F172A]/40">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md">
              CV
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight text-white leading-tight">
                  Costa Vista
                </span>
                <span className="text-[10px] uppercase tracking-wider text-blue-400 font-semibold">
                  Finance DSA CRM
                </span>
              </div>
            )}
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Group Items */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6 scrollbar-thin">
          {navigationGroups.map((group) => (
            <div key={group.group}>
              {!sidebarCollapsed && (
                <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {group.group}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                        } ${sidebarCollapsed ? 'justify-center px-2' : ''}`
                      }
                      title={sidebarCollapsed ? item.name : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
                      {!sidebarCollapsed && (
                        <div className="flex items-center justify-between flex-1 truncate">
                          <span className="truncate">{item.name}</span>
                          <div className="flex items-center gap-1.5 ml-2">
                            {item.count !== undefined && (
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                                  item.alert ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-300'
                                }`}
                              >
                                {item.count}
                              </span>
                            )}
                            {item.badge && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded-md font-semibold bg-slate-800 text-slate-400 border border-slate-700/60">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0F172A]/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 ring-2 ring-blue-500/30">
              {currentUser?.name?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate leading-tight">
                  {currentUser?.name || 'Administrator'}
                </p>
                <span className="inline-block text-[10px] font-medium text-blue-400 truncate">
                  {currentUser?.role || 'Super Admin'}
                </span>
              </div>
            )}
            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 2. Main Content Wrapper */}
      {/* ======================================================== */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'ml-18' : 'ml-64'
        }`}
      >
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-30 flex items-center justify-between px-6 shadow-2xs">
          {/* Left: Breadcrumbs & Indian FY Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-400">Portal</span>
              <span>/</span>
              <span className="font-semibold text-slate-800">{getBreadcrumb()}</span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              FY 2024–25 (Active)
            </span>
          </div>

          {/* Center/Right: Global Search, Notifications, User Menu */}
          <div className="flex items-center gap-3">
            {/* Global Search Bar */}
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => {
                  setGlobalSearchQuery(e.target.value);
                  if (location.pathname !== '/leads' && e.target.value) {
                    navigate('/leads');
                  }
                }}
                placeholder="Search leads, mobile, customers..."
                className="w-full pl-9 pr-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setUserDropdownOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-600 ring-2 ring-white" />
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      Notifications ({unreadNotifs.length} new)
                    </span>
                    {unreadNotifs.length > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-medium text-blue-600 hover:text-blue-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        No notifications
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            markNotificationRead(notif.id);
                            if (notif.link) navigate(notif.link);
                            setNotifDropdownOpen(false);
                          }}
                          className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors ${
                            !notif.isRead ? 'bg-blue-50/40 font-medium' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-800">{notif.title}</span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(notif.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-slate-600 mt-0.5 line-clamp-2">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role Quick Switcher & User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setUserDropdownOpen(!userDropdownOpen);
                  setNotifDropdownOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                  {currentUser?.name?.slice(0, 1) || 'A'}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-slate-800 leading-none">
                    {currentUser?.name?.split(' ')[0] || 'User'}
                  </p>
                  <span className="text-[10px] font-medium text-slate-400 leading-none">
                    {currentUser?.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{currentUser?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                    <span className="mt-1 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {currentUser?.role}
                    </span>
                  </div>

                  {/* Quick Role Switcher (Demonstration Essential) */}
                  <div className="px-4 py-2 border-b border-slate-100">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 mb-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Switch Role (Demo Mode)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {rolesList.map((r) => (
                        <button
                          key={r}
                          onClick={() => {
                            switchRole(r);
                            setUserDropdownOpen(false);
                          }}
                          className={`text-left text-[11px] px-2 py-1 rounded-md transition-colors ${
                            currentUser?.role === r
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Routed Outlet */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
