import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Activity, TrendingUp, Search, ChevronDown, MoreVertical,
  Edit, Trash, FileText, MapPin, Plus, UserPlus, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { customerAPI } from '../utils/api';
import { useSettingsStore } from '../store/settingsStore';
import PageLoader from '../components/PageLoader';
import CustomerFormModal from '../components/CustomerFormModal';

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const formatAmount = useSettingsStore((state) => state.formatAmount);

  // States
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL'); // ALL, has_invoices, no_invoices
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [selectedCustomerForEdit, setSelectedCustomerForEdit] = useState(null);
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);

  // Fetch Customers
  const { data: customers = [], isLoading, isError } = useQuery({
    queryKey: ['customers', search, filter],
    queryFn: () => {
      const params = {};
      if (search) params.name = search;
      if (filter !== 'ALL') params.filter = filter;
      return customerAPI.getAll(params);
    }
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => customerAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['customers']);
      toast.success('Customer profile deleted');
    },
    onError: () => {
      toast.error('Failed to delete customer. Ensure they have no invoices linked.');
    }
  });

  // Stats Calculations
  const totalCustomers = customers.length;
  const activeCustomersCount = customers.filter(c => c.invoices && c.invoices.length > 0).length;
  const totalRevenue = customers.reduce((sum, cust) => {
    const custPaidTotal = cust.invoices
      ? cust.invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.total || 0), 0)
      : 0;
    return sum + custPaidTotal;
  }, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 select-none">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
            <Users className="w-8 h-8 text-primary" />
            <span>Customers</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">Manage client profiles and track revenue flow per business.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setSelectedCustomerForEdit(null);
            setFormDrawerOpen(true);
          }}
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-primary to-primary-dark text-white font-bold h-11 px-5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all text-sm self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Add Customer</span>
        </motion.button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-primary">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-800 leading-none mb-1">{totalCustomers}</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Customers</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-800 leading-none mb-1">{activeCustomersCount}</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Accounts</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-slate-800 leading-none mb-1 truncate">{formatAmount(totalRevenue)}</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lifetime Billing</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, business details..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-slate-400 text-slate-800"
          />
        </div>

        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="appearance-none h-10 pl-4 pr-10 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-white text-slate-700 font-semibold"
          >
            <option value="ALL">All Clients</option>
            <option value="has_invoices">Active Bills Only</option>
            <option value="no_invoices">Inactive Accounts</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Customers Grid */}
      {isLoading ? (
        <PageLoader />
      ) : isError ? (
        <div className="bg-red-50 text-red-600 rounded-2xl p-6 border border-red-100 flex items-center justify-center space-x-2">
          <AlertCircle className="w-5 h-5" />
          <span className="font-semibold">Failed to fetch customer list. Please reload.</span>
        </div>
      ) : customers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
          <div className="w-28 h-28 text-slate-200 mb-4 flex items-center justify-center">
            <UserPlus className="w-16 h-16" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Customers Added</h3>
          <p className="text-slate-450 text-xs mt-1 text-center max-w-xs">
            Start compiling client profiles to accelerate document composition.
          </p>
          <button
            onClick={() => {
              setSelectedCustomerForEdit(null);
              setFormDrawerOpen(true);
            }}
            className="mt-5 h-10 px-5 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/20 hover:bg-primary-dark transition-all"
          >
            + Create Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {customers.map((cust) => {
              const initials = cust.name
                .split(' ')
                .slice(0, 2)
                .map(w => w[0])
                .join('')
                .toUpperCase();

              const invoicesCount = cust.invoices ? cust.invoices.length : 0;
              const customerRev = cust.invoices
                ? cust.invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.total || 0), 0)
                : 0;

              return (
                <motion.div
                  key={cust.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20 transition-all flex flex-col justify-between h-56 relative group"
                >
                  {/* Top content */}
                  <div>
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-[#8B5CF6] text-white flex items-center justify-center font-bold text-sm shadow-md">
                        {initials}
                      </div>

                      {/* Dropdown Menu */}
                      <div className="relative">
                        <button
                          onClick={() => setActiveDropdownId(activeDropdownId === cust.id ? null : cust.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          <MoreVertical className="w-4.5 h-4.5" />
                        </button>

                        {activeDropdownId === cust.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-100 rounded-xl shadow-xl py-1 z-20 text-xs">
                              <button
                                onClick={() => {
                                  setActiveDropdownId(null);
                                  setSelectedCustomerForEdit(cust);
                                  setFormDrawerOpen(true);
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:bg-slate-50 text-left font-semibold"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Edit Profile</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveDropdownId(null);
                                  if (confirm(`Are you sure you want to delete ${cust.name}?`)) {
                                    deleteMutation.mutate(cust.id);
                                  }
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 text-left font-semibold"
                              >
                                <Trash className="w-3.5 h-3.5" />
                                <span>Delete Profile</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Middle Info */}
                    <div className="mt-3.5 space-y-1">
                      <h4 className="font-extrabold text-slate-800 text-sm leading-tight truncate">{cust.name}</h4>
                      <p className="text-xs text-slate-450 truncate">{cust.email || 'No email registered'}</p>
                      {cust.phone && <p className="text-[11px] text-slate-400">{cust.phone}</p>}
                    </div>
                  </div>

                  {/* Bottom Stats footer */}
                  <div className="border-t border-slate-100 pt-3.5 mt-3 flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <div className="flex items-center space-x-1">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <span>{invoicesCount} Docs</span>
                    </div>

                    <div className="flex items-center space-x-1 text-slate-700">
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                      <span>{formatAmount(customerRev)}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Drawer */}
      {formDrawerOpen && (
        <CustomerFormModal
          customer={selectedCustomerForEdit}
          onClose={() => setFormDrawerOpen(false)}
        />
      )}
    </div>
  );
}
