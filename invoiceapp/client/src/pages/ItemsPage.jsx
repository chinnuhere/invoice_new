import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Search, ChevronDown, MoreVertical, Edit, Copy, Trash,
  Plus, AlertCircle, ShoppingCart
} from 'lucide-react';
import toast from 'react-hot-toast';
import { itemAPI } from '../utils/api';
import { useSettingsStore } from '../store/settingsStore';
import PageLoader from '../components/PageLoader';
import ItemFormModal from '../components/ItemFormModal';

export default function ItemsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const formatAmount = useSettingsStore((state) => state.formatAmount);

  // States
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name_asc');
  const [stockFilter, setStockFilter] = useState('ALL'); // ALL, in_stock, low_stock, out_of_stock
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState(null);
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);

  // Fetch Items
  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['items', search],
    queryFn: () => itemAPI.getAll({ name: search })
  });

  // Mutations
  const deleteMutation = useMutation({
    mutationFn: (id) => itemAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['items']);
      toast.success('Product removed from catalog');
    },
    onError: () => {
      toast.error('Failed to remove product. Check if it is currently billed.');
    }
  });

  // Filter & Sort logic
  const filteredItems = items
    .filter((item) => {
      if (stockFilter === 'ALL') return true;
      if (stockFilter === 'in_stock') return item.stock !== null && item.stock > 10;
      if (stockFilter === 'low_stock') return item.stock !== null && item.stock > 0 && item.stock <= 10;
      if (stockFilter === 'out_of_stock') return item.stock !== null && item.stock === 0;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      return 0;
    });

  const getStockBadge = (stock) => {
    if (stock === null || stock === undefined) return null;
    if (stock === 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-650 border border-red-100">
          ✗ Out of stock
        </span>
      );
    }
    if (stock <= 10) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
          ⚠ {stock} left
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-650 border border-emerald-100">
        ✓ {stock} in stock
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 select-none animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
            <Package className="w-8 h-8 text-primary" />
            <span>Items & Products</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">Manage catalog details, pricing schemes, and inventory counts.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setSelectedItemForEdit(null);
            setFormDrawerOpen(true);
          }}
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-primary to-primary-dark text-white font-bold h-11 px-5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all text-sm self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Add Catalog Item</span>
        </motion.button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items by name, code SKU..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-slate-400 text-slate-800"
            />
          </div>

          <div className="relative">
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="appearance-none h-10 pl-4 pr-10 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-white text-slate-700 font-semibold"
            >
              <option value="ALL">All Items</option>
              <option value="in_stock">In Stock (&gt;10)</option>
              <option value="low_stock">Low Stock (≤10)</option>
              <option value="out_of_stock">Out of Stock (0)</option>
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="appearance-none h-10 pl-4 pr-10 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-white text-slate-700 font-semibold"
          >
            <option value="name_asc">Name A-Z</option>
            <option value="name_desc">Name Z-A</option>
            <option value="price_desc">Highest Price</option>
            <option value="price_asc">Lowest Price</option>
            <option value="newest">Newly Cataloged</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Grid Content */}
      {isLoading ? (
        <PageLoader />
      ) : isError ? (
        <div className="bg-red-50 text-red-600 rounded-2xl p-6 border border-red-100 flex items-center justify-center space-x-2">
          <AlertCircle className="w-5 h-5" />
          <span className="font-semibold">Failed to load product catalog. Please retry.</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
          <div className="w-28 h-28 text-slate-200 mb-4 flex items-center justify-center">
            <Package className="w-16 h-16" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No catalog items</h3>
          <p className="text-slate-450 text-xs mt-1 text-center max-w-xs">
            Start cataloging products or hourly services to select them quickly on invoice forms.
          </p>
          <button
            onClick={() => {
              setSelectedItemForEdit(null);
              setFormDrawerOpen(true);
            }}
            className="mt-5 h-10 px-5 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/20 hover:bg-primary-dark transition-all"
          >
            + Catalog Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-sm hover:shadow-md hover:border-primary transition-all flex flex-col justify-between"
              >
                {/* Photo Header */}
                <div className="relative h-40 bg-slate-100 flex items-center justify-center overflow-hidden">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-primary/10 to-purple-500/10 flex items-center justify-center text-primary/30">
                      <Package className="w-12 h-12" />
                    </div>
                  )}

                  {/* Stock tag overlay */}
                  {item.stock !== null && (
                    <div className="absolute bottom-2.5 left-2.5">
                      {getStockBadge(item.stock)}
                    </div>
                  )}
                </div>

                {/* Body Content */}
                <div className="p-4 flex-grow space-y-2.5">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-extrabold text-slate-800 text-sm leading-tight line-clamp-2">{item.name}</h4>
                    {item.productCode && (
                      <span className="bg-slate-100 text-[10px] font-bold text-slate-500 font-mono px-2 py-0.5 rounded-lg border border-slate-150">
                        {item.productCode}
                      </span>
                    )}
                  </div>

                  <p className="text-xl font-black text-primary">{formatAmount(item.price)}</p>

                  {item.description && (
                    <p className="text-xs text-slate-450 line-clamp-2 leading-relaxed">{item.description}</p>
                  )}
                </div>

                {/* Footer buttons */}
                <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      // Navigate to new invoice prepopulated with item parameters
                      navigate(`/invoices/new`);
                      toast.success(`Loaded ${item.name} to builder template!`);
                    }}
                    className="h-8.5 px-3 rounded-lg border border-primary/30 text-primary font-bold text-[10px] uppercase tracking-wider hover:bg-primary hover:text-white transition-colors flex items-center space-x-1"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Bill Item</span>
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-100 transition-colors"
                    >
                      <MoreVertical className="w-4.5 h-4.5" />
                    </button>

                    {activeDropdownId === item.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)} />
                        <div className="absolute right-0 bottom-8 mt-1.5 w-32 bg-white border border-slate-100 rounded-xl shadow-xl py-1 z-20 text-xs">
                          <button
                            onClick={() => {
                              setActiveDropdownId(null);
                              setSelectedItemForEdit(item);
                              setFormDrawerOpen(true);
                            }}
                            className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:bg-slate-50 text-left font-semibold"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Product</span>
                          </button>
                          <button
                            onClick={() => {
                              setActiveDropdownId(null);
                              if (confirm(`Remove ${item.name} from catalog?`)) {
                                deleteMutation.mutate(item.id);
                              }
                            }}
                            className="w-full flex items-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 text-left font-semibold"
                          >
                            <Trash className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Form modal drawer */}
      {formDrawerOpen && (
        <ItemFormModal
          item={selectedItemForEdit}
          onClose={() => setFormDrawerOpen(false)}
        />
      )}
    </div>
  );
}
