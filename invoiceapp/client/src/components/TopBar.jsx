import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, LogOut, Settings as SettingsIcon, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function TopBar({ onToggleDrawer }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, clearUser } = useAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/invoices/new')) return 'New Invoice';
    if (path.startsWith('/invoices/')) return 'Edit Invoice';
    if (path.startsWith('/invoices')) return 'Invoices';
    if (path.startsWith('/customers')) return 'Customers';
    if (path.startsWith('/items')) return 'Items & Products';
    if (path.startsWith('/settings')) return 'Settings';
    if (path.startsWith('/more')) return 'More';
    return 'Dashboard';
  };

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

  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() : 'U';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleDrawer}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4">
        <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all">
          <Search className="w-5 h-5" />
        </button>

        <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
        </button>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-[#8B5CF6] text-white flex items-center justify-center font-bold text-sm shadow hover:opacity-90 active:scale-95 transition-all"
          >
            {initials}
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-100 shadow-xl py-1.5 z-20 text-sm animate-fadeIn">
                <div className="px-4 py-2 border-b border-slate-50">
                  <p className="font-semibold text-slate-800 truncate">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>My Profile</span>
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <SettingsIcon className="w-4 h-4" />
                  <span>Settings</span>
                </Link>

                <div className="h-px bg-slate-100 my-1" />

                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center space-x-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
