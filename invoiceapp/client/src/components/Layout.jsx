import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Users, Package, Settings, HelpCircle,
  LogOut, Sparkles, Home, MoreHorizontal, X, ArrowUpRight
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';
import TopBar from './TopBar';

export default function Layout() {
  const { user, clearUser } = useAuthStore();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      clearUser();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (err) {
      toast.error('Logout failed');
    }
  };

  const companyInitials = user?.company?.name
    ? user.company.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : 'CO';

  const userInitials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'U';

  const navItems = [
    { to: '/invoices', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/invoices', label: 'Invoices', icon: FileText },
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/items', label: 'Items & Products', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none">
      <div className="flex flex-1">
        {/* Left Sidebar Fixed (for >1024px desktop) */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-slate-200 fixed h-screen top-0 bottom-0 left-0 z-20 shadow-sm">
          {/* Logo Area */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 bg-gradient-to-tr from-primary to-[#8B5CF6] rounded-lg flex items-center justify-center text-white shadow shadow-primary/30">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="font-bold text-slate-800 text-lg">InvoiceApp</span>
              <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 py-0.5 px-1.5 rounded-full">v1.0</span>
            </div>
          </div>

          {/* Company Section */}
          <div className="px-6 py-4 flex items-center space-x-3 border-b border-slate-100 bg-slate-50/50">
            {user?.company?.logoUrl ? (
              <img
                src={user.company.logoUrl}
                alt="Logo"
                className="w-10 h-10 rounded-xl object-contain border border-slate-100 bg-white"
              />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-tr from-primary to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-inner">
                {companyInitials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{user?.company?.name || 'My Business'}</p>
              <span className="inline-block text-[10px] font-bold text-amber-600 bg-amber-50 rounded-full px-2 py-0.5 border border-amber-100">
                Free Plan
              </span>
            </div>
          </div>

          {/* Main Links */}
          <nav className="flex-1 px-4 py-4 space-y-1">
            {navItems.map((item, idx) => (
              <NavLink
                key={idx}
                to={item.to}
                end={item.to === '/invoices' && idx === 0}
                className={({ isActive }) => `
                  flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all
                  ${isActive
                    ? 'text-primary bg-indigo-50/60 border-l-[3px] border-primary font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}
                `}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            ))}

            <div className="h-px bg-slate-100 my-4" />

            <NavLink
              to="/settings"
              className={({ isActive }) => `
                flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all
                ${isActive
                  ? 'text-primary bg-indigo-50/60 border-l-[3px] border-primary font-semibold'
                  : 'text-slate-650 hover:bg-slate-50 hover:text-slate-800'}
              `}
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </NavLink>

            <Link
              to="#"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-all"
            >
              <HelpCircle className="w-5 h-5" />
              <span>Help & Support</span>
            </Link>
          </nav>

          {/* Upgrade Banner */}
          <div className="p-4 mx-4 mb-4 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-2xl text-white shadow-lg shadow-indigo-100/40 relative overflow-hidden flex flex-col space-y-3">
            <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div>
              <div className="flex items-center space-x-1">
                <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                <h4 className="text-sm font-bold">Upgrade to Pro</h4>
              </div>
              <p className="text-[11px] text-indigo-100 leading-tight mt-1">Remove watermark & get unlimited documents</p>
            </div>
            <button className="w-full bg-white text-primary font-bold text-xs py-2 rounded-xl flex items-center justify-center space-x-1 shadow hover:bg-slate-50 hover:scale-[1.02] active:scale-[0.98] transition-all">
              <span>Upgrade Now</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Profile Section Bottom */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold text-xs">
                {userInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate leading-none mb-1">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[10px] text-slate-400 truncate leading-none">
                  {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Sidebar Drawer for mobile overlay */}
        {isDrawerOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex animate-fadeIn">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsDrawerOpen(false)}
            />
            <aside className="relative flex flex-col w-72 max-w-xs bg-white h-full shadow-2xl z-50">
              <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 bg-gradient-to-tr from-primary to-[#8B5CF6] rounded-lg flex items-center justify-center text-white shadow shadow-primary/30">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <span className="font-bold text-slate-800">InvoiceApp</span>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 py-4 flex items-center space-x-3 border-b border-slate-100 bg-slate-50/50">
                <div className="w-9 h-9 bg-gradient-to-tr from-primary to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-inner">
                  {companyInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{user?.company?.name || 'My Business'}</p>
                  <span className="inline-block text-[10px] font-bold text-amber-600 bg-amber-50 rounded-full px-2 py-0.5 border border-amber-100">
                    Free Plan
                  </span>
                </div>
              </div>

              <nav className="flex-grow px-4 py-4 space-y-1.5">
                {navItems.map((item, idx) => (
                  <NavLink
                    key={idx}
                    to={item.to}
                    onClick={() => setIsDrawerOpen(false)}
                    className={({ isActive }) => `
                      flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all
                      ${isActive
                        ? 'text-primary bg-indigo-50/60 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}
                    `}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}

                <div className="h-px bg-slate-100 my-4" />

                <NavLink
                  to="/settings"
                  onClick={() => setIsDrawerOpen(false)}
                  className={({ isActive }) => `
                    flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all
                    ${isActive
                      ? 'text-primary bg-indigo-50/60 font-semibold'
                      : 'text-slate-650 hover:bg-slate-50 hover:text-slate-800'}
                  `}
                >
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </NavLink>
              </nav>

              <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold text-xs">
                    {userInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 truncate leading-none mb-1">
                      {user?.firstName}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate leading-none">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </aside>
          </div>
        )}

        <div className="flex-1 flex flex-col lg:pl-64 min-w-0 pb-16 lg:pb-0">
          <TopBar onToggleDrawer={() => setIsDrawerOpen(true)} />

          <main className="flex-grow p-4 md:p-6 bg-[#F8FAFC]">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (<768px view) */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 lg:hidden flex justify-around items-center z-30 shadow-lg px-2 select-none">
        <NavLink
          to="/invoices"
          end
          className={({ isActive }) => `
            flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all
            ${isActive ? 'text-primary scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'}
          `}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-1">Home</span>
        </NavLink>

        <NavLink
          to="/invoices"
          className={({ isActive }) => `
            flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all
            ${isActive ? 'text-primary scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'}
          `}
        >
          <FileText className="w-5 h-5" />
          <span className="text-[10px] mt-1">Invoices</span>
        </NavLink>

        <NavLink
          to="/customers"
          className={({ isActive }) => `
            flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all
            ${isActive ? 'text-primary scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'}
          `}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] mt-1">Customers</span>
        </NavLink>

        <NavLink
          to="/more"
          className={({ isActive }) => `
            flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all
            ${isActive ? 'text-primary scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'}
          `}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] mt-1">More</span>
        </NavLink>
      </nav>
    </div>
  );
}
