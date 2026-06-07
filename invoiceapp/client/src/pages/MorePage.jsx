import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Package, FileText, Sparkles, Zap, Globe, BarChart2, Gift, 
  BookOpen, Monitor, MessageCircle, MoreHorizontal, MessageSquare, 
  Mail, ChevronRight, ArrowUpRight
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { customerAPI, itemAPI, invoiceAPI } from '../utils/api';

export default function MorePage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const companyInitials = user?.company?.name
    ? user.company.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : 'CO';

  // Fetch counts dynamically for high-fidelity metrics
  const { data: customers = [] } = useQuery({
    queryKey: ['customers', 'count'],
    queryFn: () => customerAPI.getAll()
  });

  const { data: items = [] } = useQuery({
    queryKey: ['items', 'count'],
    queryFn: () => itemAPI.getAll()
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', 'count'],
    queryFn: () => invoiceAPI.getAll()
  });

  return (
    <div className="max-w-md mx-auto space-y-5 pb-16 select-none animate-fadeIn">
      
      {/* HERO CARD */}
      <div className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white p-6 rounded-2xl shadow-lg shadow-indigo-100/50 flex flex-col justify-between space-y-6 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center font-black text-xl shadow">
            {companyInitials}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-extrabold text-lg truncate leading-tight">{user?.company?.name || 'My Business'}</h3>
            <p className="text-xs text-indigo-150 truncate mt-0.5">{user?.email}</p>
            <span className="inline-block mt-2 text-[10px] font-bold text-amber-600 bg-amber-50 rounded-full px-2 py-0.5 border border-amber-100 select-none">
              Free Plan
            </span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="border-t border-white/10 pt-4 flex justify-between items-center text-xs text-indigo-100 font-semibold select-none">
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4 text-indigo-200" />
            <span>{customers.length} Customers</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="flex items-center space-x-1">
            <Package className="w-4 h-4 text-indigo-200" />
            <span>{items.length} Products</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="flex items-center space-x-1">
            <FileText className="w-4 h-4 text-indigo-200" />
            <span>{invoices.length} Bills</span>
          </div>
        </div>

        {/* Edit Profile overlay button */}
        <button
          onClick={() => navigate('/settings')}
          className="absolute top-4 right-4 h-8 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] uppercase tracking-wider transition-colors border border-white/10"
        >
          Edit
        </button>
      </div>

      {/* UPGRADE PRO BANNER */}
      <div className="bg-white border-2 border-dashed border-[#6366F1]/30 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
              <Sparkles className="w-5 h-5 text-[#6366F1]" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm leading-none">Upgrade to Pro</h4>
              <p className="text-[11px] text-slate-450 mt-1 leading-normal">
                Unlock custom domains, remove branding watermarks, and issue unlimited bills.
              </p>
            </div>
          </div>
          <button className="h-9 px-4 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20 hover:scale-[1.01] transition-all flex-shrink-0">
            Upgrade
          </button>
        </div>

        {/* Check items */}
        <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-500 font-semibold border-t pt-3 border-slate-100 select-none">
          <div className="flex items-center space-x-1">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>Unlimited Docs</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>No Watermark</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>Custom Logo</span>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS GRID */}
      <div className="grid grid-cols-2 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-3 cursor-pointer hover:border-purple-200 transition-colors">
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-650 flex-shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1">
              <h5 className="font-bold text-slate-800 text-xs truncate">AI Contracts</h5>
              <span className="bg-purple-100 text-[8px] font-bold text-purple-600 px-1 rounded">Beta</span>
            </div>
            <p className="text-[10px] text-slate-450 mt-0.5 truncate">Legal contract drafts</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-3 cursor-pointer hover:border-blue-200 transition-colors">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 flex-shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h5 className="font-bold text-slate-800 text-xs truncate">AI Storefront</h5>
            <p className="text-[10px] text-slate-450 mt-0.5 truncate">Launch in 30 secs</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-3 cursor-pointer hover:border-emerald-200 transition-colors">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500 flex-shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h5 className="font-bold text-slate-800 text-xs truncate">Cash Flow</h5>
            <p className="text-[10px] text-slate-450 mt-0.5 truncate">Revenue audits</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-3 cursor-pointer hover:border-amber-200 transition-colors">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 flex-shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h5 className="font-bold text-slate-800 text-xs truncate">Referrals</h5>
            <p className="text-[10px] text-slate-450 mt-0.5 truncate">Earn free credits</p>
          </div>
        </div>
      </div>

      {/* HELP AND FEATURES LIST */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50 overflow-hidden text-xs text-slate-650 font-bold select-none">
        <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors">
          <div className="flex items-center space-x-3">
            <BookOpen className="w-4.5 h-4.5 text-slate-400" />
            <span>Tutorials & Guides</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-350" />
        </div>

        <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors">
          <div className="flex items-center space-x-3">
            <Monitor className="w-4.5 h-4.5 text-slate-400" />
            <span>Switch to Desktop Web Version</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-350" />
        </div>

        <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors">
          <div className="flex items-center space-x-3">
            <MessageCircle className="w-4.5 h-4.5 text-slate-400" />
            <span>Request Feature / Report Bug</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-350" />
        </div>
      </div>

      {/* SUPPORT TEAM */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 select-none">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Customer Support</span>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageSquare className="w-5 h-5 text-primary" />
              <div className="text-xs">
                <p className="font-bold text-slate-800">Live Chat Helpdesk</p>
                <p className="text-[10px] text-slate-400">Usually replies in minutes</p>
              </div>
            </div>
            <span className="bg-emerald-50 text-emerald-650 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse inline-block mr-1" />
              <span>Online</span>
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <Mail className="w-5 h-5 text-slate-400" />
            <div className="text-xs">
              <p className="font-bold text-slate-800">support@invoiceapp.com</p>
              <p className="text-[10px] text-slate-400">Hourly response times</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
