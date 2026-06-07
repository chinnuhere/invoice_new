import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, FileText, CheckCircle, Clock, TrendingUp, Search,
  ChevronDown, MoreVertical, Archive, Trash, Eye, Copy, Edit,
  User as UserIcon, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { invoiceAPI } from '../utils/api';
import { useSettingsStore } from '../store/settingsStore';
import PageLoader from '../components/PageLoader';
import PreviewModal from '../components/PreviewModal';

const DOC_TYPES = [
  { id: 'INVOICE', label: 'Invoice' },
  { id: 'ESTIMATE', label: 'Estimate' },
  { id: 'CREDIT_NOTE', label: 'Credit Note' },
  { id: 'DELIVERY_NOTE', label: 'Delivery Note' },
  { id: 'PURCHASE_ORDER', label: 'Purchase Order' }
];

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All Statuses' },
  { id: 'DRAFT', label: 'Draft' },
  { id: 'SAVED', label: 'Saved' },
  { id: 'SENT', label: 'Sent' },
  { id: 'PAID', label: 'Paid' },
  { id: 'ARCHIVED', label: 'Archived' },
  { id: 'TRASH', label: 'Trash' }
];

export default function InvoicesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const formatAmount = useSettingsStore((state) => state.formatAmount);

  // States
  const [docType, setDocType] = useState('INVOICE');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [selectedInvoiceForPreview, setSelectedInvoiceForPreview] = useState(null);

  // Fetch Invoices
  // To handle offline / localStorage backup:
  const { data: invoices = [], isLoading, isError } = useQuery({
    queryKey: ['invoices', docType, statusFilter, showArchived],
    queryFn: () => {
      // Build query params
      const params = {
        type: docType,
        archived: showArchived ? 'true' : 'false'
      };
      if (statusFilter !== 'ALL') {
        params.status = statusFilter;
      }
      return invoiceAPI.getAll(params);
    },
    // Store in localStorage on success so app feels fast on revisit
    meta: {
      onSuccess: (data) => {
        localStorage.setItem(`invoices_${docType}`, JSON.stringify(data));
      }
    },
    initialData: () => {
      const cached = localStorage.getItem(`invoices_${docType}`);
      return cached ? JSON.parse(cached) : undefined;
    }
  });

  // Mutations
  const duplicateMutation = useMutation({
    mutationFn: (id) => invoiceAPI.duplicate(id),
    onSuccess: (newInv) => {
      queryClient.invalidateQueries(['invoices']);
      toast.success('Invoice duplicated!');
      navigate(`/invoices/${newInv.id}`);
    },
    onError: () => toast.error('Failed to duplicate invoice')
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => invoiceAPI.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      toast.success('Invoice status updated!');
    },
    onError: () => toast.error('Failed to update status')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => invoiceAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      toast.success('Invoice deleted permanently');
    },
    onError: () => toast.error('Failed to delete invoice')
  });

  // Stats Calculations (using client-side aggregations for instant feedback)
  const totalCount = invoices.length;
  const paidCount = invoices.filter(i => i.status === 'PAID').length;
  const pendingCount = invoices.filter(i => ['DRAFT', 'SAVED'].includes(i.status)).length;
  const totalRevenue = invoices
    .filter(i => i.status === 'PAID')
    .reduce((sum, curr) => sum + (curr.total || 0), 0);

  // Filter & Sort logic
  const filteredInvoices = invoices
    .filter((inv) => {
      const customerName = inv.customer?.name || 'Walk-in Customer';
      const numberStr = String(inv.number);
      const totalStr = String(inv.total);
      const query = search.toLowerCase();
      return (
        customerName.toLowerCase().includes(query) ||
        numberStr.includes(query) ||
        totalStr.includes(query)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'date_desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount_desc') return b.total - a.total;
      if (sortBy === 'amount_asc') return a.total - b.total;
      if (sortBy === 'customer_asc') return (a.customer?.name || '').localeCompare(b.customer?.name || '');
      return 0;
    });

  // Pagination
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage) || 1;
  const paginatedInvoices = filteredInvoices.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadgeStyles = (status) => {
    switch (status) {
      case 'DRAFT': return 'bg-slate-100 text-slate-650 border-slate-200';
      case 'SAVED': return 'bg-indigo-50 text-primary border-indigo-100';
      case 'SENT': return 'bg-amber-55/10 text-amber-600 border-amber-100';
      case 'PAID': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'ARCHIVED': return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'TRASH': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getLeftAccentBarColor = (status) => {
    switch (status) {
      case 'PAID': return 'bg-emerald-500';
      case 'SAVED':
      case 'SENT': return 'bg-amber-55';
      case 'TRASH': return 'bg-red-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Invoices</h2>
          <p className="text-sm text-slate-500 mt-1">Manage, duplicate, and track your invoices</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/invoices/new')}
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-primary to-primary-dark text-white font-bold h-11 px-5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all text-sm self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>New Invoice</span>
        </motion.button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-5 border-l-4 border-primary shadow-sm min-w-[150px] flex items-center space-x-4">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-primary">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-800 leading-none mb-1">{totalCount}</p>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Docs</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-5 border-l-4 border-emerald-500 shadow-sm min-w-[150px] flex items-center space-x-4">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-800 leading-none mb-1">{paidCount}</p>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Paid Invoices</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-5 border-l-4 border-amber-500 shadow-sm min-w-[150px] flex items-center space-x-4">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-800 leading-none mb-1">{pendingCount}</p>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Draft & Saved</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-5 border-l-4 border-indigo-500 shadow-sm min-w-[150px] flex items-center space-x-4">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-primary">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-slate-800 leading-none mb-1 truncate">{formatAmount(totalRevenue)}</p>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Revenue</p>
          </div>
        </div>
      </div>

      {/* Doc type tab-bar */}
      <div className="border-b border-slate-200 overflow-x-auto scrollbar-none flex">
        {DOC_TYPES.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setDocType(tab.id);
              setCurrentPage(1);
            }}
            className={`py-3 px-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-all relative ${
              docType === tab.id
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
            {docType === tab.id && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
              />
            )}
          </button>
        ))}
      </div>

      {/* Filter and Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by client, number..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-slate-400 text-slate-800"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none h-10 pl-4 pr-10 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-white text-slate-700 font-medium"
            >
              {STATUS_FILTERS.map(f => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none h-10 pl-4 pr-10 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-white text-slate-700 font-medium"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
              <option value="customer_asc">Client Name A-Z</option>
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>

          <button
            onClick={() => {
              setShowArchived(!showArchived);
              setCurrentPage(1);
            }}
            className={`h-10 px-4 rounded-xl text-sm font-semibold flex items-center space-x-1.5 border transition-all ${
              showArchived
                ? 'bg-indigo-50 border-primary/20 text-primary'
                : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Archive className="w-4 h-4" />
            <span>Archived</span>
          </button>
        </div>
      </div>

      {/* Invoice List Content */}
      {isLoading ? (
        <PageLoader />
      ) : isError ? (
        <div className="bg-red-50 text-red-600 rounded-2xl p-6 border border-red-100 flex items-center justify-center space-x-2">
          <AlertCircle className="w-5 h-5" />
          <span className="font-semibold">Failed to load invoices. Please retry.</span>
        </div>
      ) : paginatedInvoices.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
          <div className="w-32 h-32 text-slate-250 mb-6">
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-800">No documents found</h3>
          <p className="text-slate-450 text-sm mt-1 max-w-xs text-center">
            Create your first document to get started tracking payments.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/invoices/new')}
            className="mt-6 flex items-center space-x-2 bg-primary text-white font-bold h-10 px-5 rounded-xl shadow-md shadow-primary/20 hover:bg-primary-dark transition-all text-sm"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Create Invoice</span>
          </motion.button>
        </div>
      ) : (
        <div className="space-y-3.5">
          <AnimatePresence mode="popLayout">
            {paginatedInvoices.map((invoice) => {
              const customerName = invoice.customer?.name || 'Walk-in Customer';
              const formattedDate = new Date(invoice.date).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              });

              return (
                <motion.div
                  key={invoice.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 flex items-stretch relative overflow-visible hover:shadow-md hover:-translate-y-0.5 transition-all group"
                >
                  {/* Left accent bar indicator */}
                  <div className={`w-1.5 rounded-l-2xl ${getLeftAccentBarColor(invoice.status)}`} />

                  <div className="flex-grow p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Top Row / Client details */}
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-2.5">
                        <span className="font-bold text-slate-800 text-base">#{invoice.number}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadgeStyles(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                        <UserIcon className="w-3.5 h-3.5" />
                        <span className="font-medium">{customerName}</span>
                        <span className="text-slate-300">•</span>
                        <span>{formattedDate}</span>
                      </div>
                    </div>

                    {/* Right side Amount + Action Dropdown */}
                    <div className="flex items-center justify-between md:justify-end gap-6">
                      <div className="text-right">
                        <p className="text-lg font-extrabold text-slate-800">{formatAmount(invoice.total)}</p>
                        {invoice.items && invoice.items.length > 0 && (
                          <p className="text-[11px] text-slate-400 truncate max-w-[150px]">
                            {invoice.items[0].name} {invoice.items.length > 1 ? `+${invoice.items.length - 1} items` : ''}
                          </p>
                        )}
                      </div>

                      {/* Dropdown Menu */}
                      <div className="relative">
                        <button
                          onClick={() => setActiveDropdownId(activeDropdownId === invoice.id ? null : invoice.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>

                        {activeDropdownId === invoice.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-100 rounded-xl shadow-xl py-1.5 z-20 text-xs animate-fadeIn">
                              <button
                                onClick={() => {
                                  setActiveDropdownId(null);
                                  navigate(`/invoices/${invoice.id}`);
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
                              >
                                <Edit className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-semibold">Edit Details</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveDropdownId(null);
                                  setSelectedInvoiceForPreview(invoice.id);
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-semibold">Preview Document</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveDropdownId(null);
                                  duplicateMutation.mutate(invoice.id);
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
                              >
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-semibold">Duplicate</span>
                              </button>

                              {invoice.status !== 'PAID' && (
                                <button
                                  onClick={() => {
                                    setActiveDropdownId(null);
                                    updateStatusMutation.mutate({ id: invoice.id, status: 'PAID' });
                                  }}
                                  className="w-full flex items-center space-x-2 px-3 py-2 text-emerald-600 hover:bg-emerald-50 transition-colors"
                                >
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-450" />
                                  <span className="font-semibold">Mark as Paid</span>
                                </button>
                              )}

                              {invoice.status !== 'ARCHIVED' && (
                                <button
                                  onClick={() => {
                                    setActiveDropdownId(null);
                                    updateStatusMutation.mutate({ id: invoice.id, status: 'ARCHIVED' });
                                  }}
                                  className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
                                >
                                  <Archive className="w-3.5 h-3.5 text-slate-400" />
                                  <span className="font-semibold">Archive</span>
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  setActiveDropdownId(null);
                                  if (invoice.status === 'TRASH') {
                                    if (confirm('Delete this invoice permanently?')) {
                                      deleteMutation.mutate(invoice.id);
                                    }
                                  } else {
                                    updateStatusMutation.mutate({ id: invoice.id, status: 'TRASH' });
                                  }
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash className="w-3.5 h-3.5 text-red-400" />
                                <span className="font-semibold">
                                  {invoice.status === 'TRASH' ? 'Delete Forever' : 'Move to Trash'}
                                </span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination component */}
      {!isLoading && filteredInvoices.length > 0 && (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4 px-4 text-xs font-semibold text-slate-500">
          <span>
            Showing {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredInvoices.length)} of {filteredInvoices.length} docs
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3.5 py-2 rounded-xl border border-slate-250 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3.5 py-2 rounded-xl border border-slate-250 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Preview Modal Popup */}
      {selectedInvoiceForPreview && (
        <PreviewModal
          invoiceId={selectedInvoiceForPreview}
          onClose={() => setSelectedInvoiceForPreview(null)}
        />
      )}
    </div>
  );
}
