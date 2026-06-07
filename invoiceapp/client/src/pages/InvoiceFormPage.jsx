import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  GripVertical, Plus, Trash2, Percent, Scissors, FileText, Calendar, 
  ChevronDown, User as UserIcon, Eye, Send, Save, Upload, Paperclip, 
  ArrowLeft, RotateCcw, ShieldAlert, Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  invoiceAPI, customerAPI, itemAPI, settingsAPI, companyAPI, uploadAPI 
} from '../utils/api';
import { useSettingsStore } from '../store/settingsStore';
import InvoicePreview from '../components/InvoicePreview';
import CustomerFormModal from '../components/CustomerFormModal';
import ItemFormModal from '../components/ItemFormModal';

export default function InvoiceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const formatAmount = useSettingsStore((state) => state.formatAmount);

  const isEditMode = !!id;

  // Invoice form state
  const [type, setType] = useState('INVOICE');
  const [number, setNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [items, setItems] = useState([]);
  const [note, setNote] = useState('');
  const [taxRate, setTaxRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [mySignature, setMySignature] = useState(false);
  const [clientSig, setClientSig] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [isDirty, setIsDirty] = useState(false);

  // Modals state
  const [customerSelectorOpen, setCustomerSelectorOpen] = useState(false);
  const [itemSelectorOpen, setItemSelectorOpen] = useState(false);
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);
  const [newItemOpen, setNewItemOpen] = useState(false);
  const [taxConfigOpen, setTaxConfigOpen] = useState(false);

  // Search in selectors
  const [customerSearch, setCustomerSearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');

  // Fetch settings & company profile
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsAPI.get()
  });

  const { data: company } = useQuery({
    queryKey: ['company'],
    queryFn: () => companyAPI.get()
  });

  // Fetch lists for selectors
  const { data: customers = [] } = useQuery({
    queryKey: ['customers', customerSearch],
    queryFn: () => customerAPI.getAll({ name: customerSearch })
  });

  const { data: recentCustomers = [] } = useQuery({
    queryKey: ['customers', 'recent'],
    queryFn: () => customerAPI.getRecent()
  });

  const { data: catalogItems = [] } = useQuery({
    queryKey: ['items', itemSearch],
    queryFn: () => itemAPI.getAll({ name: itemSearch })
  });

  const { data: recentItems = [] } = useQuery({
    queryKey: ['items', 'recent'],
    queryFn: () => itemAPI.getRecent()
  });

  // Fetch invoice details if edit mode
  const { data: editInvoice } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => invoiceAPI.getOne(id),
    enabled: isEditMode
  });

  // Populate data on edit mode load
  useEffect(() => {
    if (isEditMode && editInvoice) {
      setType(editInvoice.type);
      setNumber(editInvoice.number);
      if (editInvoice.date) setDate(new Date(editInvoice.date).toISOString().split('T')[0]);
      if (editInvoice.dueDate) setDueDate(new Date(editInvoice.dueDate).toISOString().split('T')[0]);
      setStatus(editInvoice.status);
      setSelectedCustomer(editInvoice.customer);
      setItems(editInvoice.items.map(it => ({
        id: it.id,
        itemId: it.itemId,
        name: it.name,
        price: it.price,
        quantity: it.quantity,
        discount: it.discount,
        lineTotal: it.lineTotal
      })));
      setNote(editInvoice.note || '');
      setTaxRate(editInvoice.taxRate || 0);
      setDiscount(editInvoice.discount || 0);
      setMySignature(editInvoice.mySignature || false);
      setClientSig(editInvoice.clientSig || false);
      setPhotos(editInvoice.photos || []);
    } else if (!isEditMode && settings) {
      // Pre-fill next invoice number
      setNumber(settings.invoiceCounter);
      setNote(settings.defaultNote || '');
    }
  }, [isEditMode, editInvoice, settings]);

  // Autosave to localStorage every 30 seconds if dirty
  useEffect(() => {
    const timer = setInterval(() => {
      if (isDirty) {
        const formData = {
          type, number, date, dueDate, status, selectedCustomer, items, note, taxRate, discount, mySignature, clientSig, photos
        };
        localStorage.setItem('autosave_invoice', JSON.stringify(formData));
        toast('Draft auto-saved', { icon: '💾', duration: 1500 });
        setIsDirty(false);
      }
    }, 30000);

    return () => clearInterval(timer);
  }, [isDirty, type, number, date, dueDate, status, selectedCustomer, items, note, taxRate, discount, mySignature, clientSig, photos]);

  // Recover from autosave if it exists
  const handleRecoverDraft = () => {
    const saved = localStorage.getItem('autosave_invoice');
    if (saved) {
      const draft = JSON.parse(saved);
      setType(draft.type);
      setNumber(draft.number);
      setDate(draft.date);
      setDueDate(draft.dueDate);
      setStatus(draft.status);
      setSelectedCustomer(draft.selectedCustomer);
      setItems(draft.items);
      setNote(draft.note);
      setTaxRate(draft.taxRate);
      setDiscount(draft.discount);
      setMySignature(draft.mySignature);
      setClientSig(draft.clientSig);
      setPhotos(draft.photos);
      localStorage.removeItem('autosave_invoice');
      toast.success('Draft recovered!');
    }
  };

  // Calculations
  const subtotal = items.reduce((sum, it) => sum + (it.price * it.quantity - it.discount), 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount - discount;
  const amountDue = status === 'PAID' ? 0 : total;

  // Mutators
  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (isEditMode) {
        return invoiceAPI.update(id, data);
      } else {
        return invoiceAPI.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      toast.success(isEditMode ? 'Invoice updated!' : 'Invoice created!');
      localStorage.removeItem('autosave_invoice');
      navigate('/invoices');
    },
    onError: () => toast.error('Failed to save invoice')
  });

  const handleSaveSubmit = (e) => {
    e.preventDefault();
    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return;
    }
    if (items.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    saveMutation.mutate({
      type,
      date,
      dueDate: dueDate || null,
      customerId: selectedCustomer.id,
      status,
      items: items.map(it => ({
        itemId: it.itemId,
        name: it.name,
        price: it.price,
        quantity: it.quantity,
        discount: it.discount
      })),
      note,
      taxRate,
      discount,
      mySignature,
      clientSig,
      photos
    });
  };

  // Item list updates
  const handleAddItem = (catalogItem) => {
    const newItem = {
      itemId: catalogItem.id,
      name: catalogItem.name,
      price: catalogItem.price || 0,
      quantity: 1,
      discount: 0,
      lineTotal: catalogItem.price || 0
    };
    setItems([...items, newItem]);
    setIsDirty(true);
    setItemSelectorOpen(false);
  };

  const handleItemFieldChange = (index, field, value) => {
    const updated = [...items];
    const item = updated[index];
    item[field] = value;
    
    // Recalculate line total
    const price = parseFloat(item.price) || 0;
    const qty = parseFloat(item.quantity) || 0;
    const itemDisc = parseFloat(item.discount) || 0;
    item.lineTotal = (price * qty) - itemDisc;

    setItems(updated);
    setIsDirty(true);
  };

  const handleRemoveItem = (index) => {
    setItems(items.filter((_, idx) => idx !== index));
    setIsDirty(true);
  };

  // Upload attachments
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const toastId = toast.loading('Uploading photo...');
    try {
      const response = await uploadAPI.upload(file);
      setPhotos([...photos, response.url]);
      setIsDirty(true);
      toast.success('Photo attached!', { id: toastId });
    } catch (err) {
      toast.error('Photo upload failed.', { id: toastId });
    }
  };

  // Helper for inline Live Preview Rendering
  const mockInvoiceDataForPreview = {
    type,
    number: number || 0,
    date,
    dueDate,
    status,
    customer: selectedCustomer,
    items,
    subtotal,
    taxRate,
    taxAmount,
    discount,
    total,
    amountDue,
    note,
    mySignature,
    clientSig,
    photos
  };

  return (
    <div className="max-w-7xl mx-auto pb-16 relative">
      {/* Draft Recovery Alert */}
      {localStorage.getItem('autosave_invoice') && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-2xl flex items-center justify-between mb-6 text-xs font-semibold animate-fadeIn">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>We found an unsaved local draft for this invoice.</span>
          </div>
          <button
            onClick={handleRecoverDraft}
            className="bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg text-amber-900 transition-colors"
          >
            Recover Draft
          </button>
        </div>
      )}

      {/* Title block */}
      <div className="flex items-center space-x-3 mb-6">
        <button
          onClick={() => navigate('/invoices')}
          className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            {isEditMode ? `Edit Document #${number}` : 'Create New Document'}
          </h2>
          {isDirty && (
            <span className="text-[10px] bg-amber-50 border border-amber-100 text-amber-700 rounded-full px-2.5 py-0.5 font-bold inline-block mt-0.5">
              Unsaved changes
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form (55%) */}
        <form onSubmit={handleSaveSubmit} className="lg:col-span-7 space-y-5">
          
          {/* SECTION 1: HEADER */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            {/* Segmented Doc Type selector */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Document Type</label>
              <div className="bg-slate-100/80 rounded-xl p-1 flex gap-1">
                {DOC_TYPES.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setType(tab.id);
                      setIsDirty(true);
                    }}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold text-center transition-all ${
                      type === tab.id
                        ? 'bg-primary text-white shadow-md'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Number + Issue Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-650 mb-1.5">Document Number *</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">#</span>
                  <input
                    type="number"
                    value={number}
                    onChange={(e) => {
                      setNumber(e.target.value);
                      setIsDirty(true);
                    }}
                    className="w-full h-11 pl-8 pr-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-sm transition-all text-slate-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-655 mb-1.5 font-sans">Issue Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setIsDirty(true);
                    }}
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-sm transition-all text-slate-800 font-sans"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Due Date + Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-655 mb-1.5 font-sans">Due Date (Optional)</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                      setIsDirty(true);
                    }}
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-sm transition-all text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-650 mb-1.5">Status</label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setIsDirty(true);
                    }}
                    className="w-full h-11 pl-4 pr-10 appearance-none bg-white rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-sm transition-all text-slate-800"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="SAVED">Saved</option>
                    <option value="SENT">Sent</option>
                    <option value="PAID">Paid</option>
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: BILL TO */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">BILL TO (CUSTOMER)</span>

            {!selectedCustomer ? (
              <div className="border-[1.5px] border-dashed border-slate-200 rounded-2xl bg-slate-50/50 p-6 text-center space-y-4 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-primary">
                  <UserIcon className="w-5.5 h-5.5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">No client selected</p>
                  <p className="text-xs text-slate-400">Select an existing customer or create a new profile.</p>
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setCustomerSelectorOpen(true)}
                    className="h-10 px-4 rounded-xl border border-primary text-primary font-bold text-xs hover:bg-indigo-50/50 transition-colors"
                  >
                    + Select Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCustomerOpen(true)}
                    className="h-10 px-4 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-dark shadow shadow-primary/20 transition-colors"
                  >
                    + New Customer
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-start justify-between">
                <div className="flex items-start space-x-3.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-[#8B5CF6] text-white flex items-center justify-center font-bold text-sm shadow-md">
                    {selectedCustomer.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm leading-tight">{selectedCustomer.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{selectedCustomer.email || 'No email registered'}</p>
                    {selectedCustomer.address1 && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        {selectedCustomer.address1}, {selectedCustomer.city}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setCustomerSelectorOpen(true)}
                    className="text-xs font-semibold text-slate-500 hover:text-primary transition-colors hover:underline"
                  >
                    Change
                  </button>
                  <span className="text-slate-350 text-xs">|</span>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="text-xs font-semibold text-red-500 hover:text-red-750 transition-colors hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 3: ITEMS */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ITEMS & PRODUCTS</span>
              <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Qty | Price | Line Total</span>
            </div>

            <div className="space-y-2.5">
              {items.map((item, index) => (
                <div 
                  key={index}
                  className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
                >
                  {/* Grip + Name */}
                  <div className="flex items-center space-x-2 flex-1">
                    <div className="cursor-grab text-slate-400 p-1 hover:text-slate-600">
                      <GripVertical className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleItemFieldChange(index, 'name', e.target.value)}
                        className="w-full h-9 bg-transparent border-none p-0 focus:ring-0 text-sm font-bold text-slate-800 placeholder:text-slate-400 leading-tight"
                        placeholder="Item name or service..."
                      />
                    </div>
                  </div>

                  {/* Calculations row */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
                    {/* Qty */}
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] font-bold text-slate-450 uppercase sm:hidden">Qty:</span>
                      <input
                        type="number"
                        min="0.1"
                        step="any"
                        value={item.quantity}
                        onChange={(e) => handleItemFieldChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="w-16 h-8 text-center rounded-lg border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-primary p-0.5"
                      />
                    </div>

                    {/* Price */}
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] font-bold text-slate-450 uppercase sm:hidden">Price:</span>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          value={item.price}
                          onChange={(e) => handleItemFieldChange(index, 'price', parseFloat(e.target.value) || 0)}
                          className="w-24 h-8 pl-4 pr-1.5 rounded-lg border border-slate-200 text-xs text-slate-750 focus:outline-none focus:border-primary text-right"
                        />
                      </div>
                    </div>

                    {/* Discount */}
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] font-bold text-slate-450 uppercase sm:hidden">Disc:</span>
                      <input
                        type="number"
                        value={item.discount}
                        onChange={(e) => handleItemFieldChange(index, 'discount', parseFloat(e.target.value) || 0)}
                        className="w-16 h-8 text-center rounded-lg border border-slate-200 text-xs text-red-500 focus:outline-none focus:border-primary p-0.5 font-bold"
                        title="Discount"
                      />
                    </div>

                    {/* Total */}
                    <div className="min-w-[70px] text-right font-extrabold text-xs text-slate-800">
                      {formatAmount(item.lineTotal || (item.price * item.quantity - item.discount))}
                    </div>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add item triggers */}
            <button
              type="button"
              onClick={() => setItemSelectorOpen(true)}
              className="w-full py-3 border-[1.5px] border-dashed border-slate-200 hover:border-primary hover:bg-indigo-50/20 text-slate-500 hover:text-primary rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Item from Catalog</span>
            </button>
          </div>

          {/* SECTION 4: TOTALS & SUMMARY */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <div className="flex flex-col items-end space-y-3 text-xs">
              <table className="w-full max-w-sm">
                <tbody>
                  <tr className="border-b border-slate-50">
                    <td className="py-2 font-medium text-slate-500">Subtotal:</td>
                    <td className="py-2 text-right font-bold text-slate-800">{formatAmount(subtotal)}</td>
                  </tr>

                  {/* Tax Row Config */}
                  <tr className="border-b border-slate-50">
                    <td className="py-2 font-medium text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <span>Tax / GST:</span>
                        <button
                          type="button"
                          onClick={() => setTaxConfigOpen(!taxConfigOpen)}
                          className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          <Percent className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {taxConfigOpen && (
                        <div className="mt-1 flex items-center space-x-2 animate-fadeIn">
                          <input
                            type="number"
                            value={taxRate}
                            onChange={(e) => {
                              setTaxRate(parseFloat(e.target.value) || 0);
                              setIsDirty(true);
                            }}
                            className="w-14 h-7 rounded border border-slate-200 p-1 text-[10px] text-center"
                            placeholder="%"
                          />
                          <span className="text-[10px] text-slate-405 font-bold">% rate</span>
                        </div>
                      )}
                    </td>
                    <td className="py-2 text-right font-bold text-slate-800">
                      {taxRate > 0 ? `${taxRate}% (${formatAmount(taxAmount)})` : '—'}
                    </td>
                  </tr>

                  {/* Overall Discount */}
                  <tr className="border-b border-slate-50">
                    <td className="py-2 font-medium text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <Scissors className="w-3.5 h-3.5 text-slate-400" />
                        <span>Overall Discount:</span>
                      </div>
                      <input
                        type="number"
                        value={discount}
                        onChange={(e) => {
                          setDiscount(parseFloat(e.target.value) || 0);
                          setIsDirty(true);
                        }}
                        className="w-16 h-7 rounded border border-slate-200 p-1 text-[10px] text-center mt-1 text-red-500 font-bold"
                        placeholder="₹ 0.00"
                      />
                    </td>
                    <td className="py-2 text-right font-bold text-red-500">
                      {discount > 0 ? `-${formatAmount(discount)}` : '—'}
                    </td>
                  </tr>

                  <tr className="border-b-2 border-slate-100">
                    <td className="py-3 font-bold text-slate-800 text-sm">Total:</td>
                    <td className="py-3 text-right font-extrabold text-primary text-base">{formatAmount(total)}</td>
                  </tr>
                </tbody>
              </table>

              {/* Amount Due highlight box */}
              <div className="w-full max-w-sm bg-indigo-50 border border-indigo-100/50 p-4 rounded-2xl flex justify-between items-center mt-2.5">
                <span className="font-bold text-slate-650 text-xs uppercase tracking-wider">Amount Due</span>
                <span className="font-extrabold text-lg text-primary">{formatAmount(amountDue)}</span>
              </div>
            </div>
          </div>

          {/* SECTION 5: NOTES */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-650">Customer Note</label>
              <span className="text-[10px] text-slate-400">{note.length} / 500 chars</span>
            </div>
            <textarea
              value={note}
              onChange={(e) => {
                setNote(e.target.value.slice(0, 500));
                setIsDirty(true);
              }}
              rows={3}
              placeholder="Add terms, bank details, payment details, or special notes for your customer..."
              className="w-full p-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs transition-all text-slate-700 resize-none leading-relaxed"
            />
          </div>

          {/* SECTION 6: SIGNATURES & ATTACHMENTS */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Signatures & Photos</span>

            {/* Signature toggles */}
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                <div>
                  <h5 className="text-xs font-bold text-slate-700">Attach My Signature</h5>
                  <p className="text-[10px] text-slate-400">Embed your default signature registered in Settings.</p>
                </div>
                <input
                  type="checkbox"
                  checked={mySignature}
                  onChange={(e) => {
                    setMySignature(e.target.checked);
                    setIsDirty(true);
                  }}
                  className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                <div>
                  <h5 className="text-xs font-bold text-slate-700">Client Signature Line</h5>
                  <p className="text-[10px] text-slate-400">Show signature verification line for client on print/PDF.</p>
                </div>
                <input
                  type="checkbox"
                  checked={clientSig}
                  onChange={(e) => {
                    setClientSig(e.target.checked);
                    setIsDirty(true);
                  }}
                  className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
                />
              </div>
            </div>

            {/* Attachments drag & drop zone */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-650">Photos & Attachments</label>
              <div className="relative border-2 border-dashed border-slate-200 hover:border-primary hover:bg-slate-50/20 rounded-xl p-6 text-center transition-all cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center space-y-2 text-slate-450 hover:text-slate-650">
                  <Upload className="w-8 h-8" />
                  <p className="text-xs font-semibold">Drop files here or click to browse</p>
                  <p className="text-[10px] text-slate-400">Accepts image files up to 5MB</p>
                </div>
              </div>

              {/* Photos preview grid */}
              {photos.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                  {photos.map((url, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-slate-100 bg-slate-100">
                      <img src={url} alt="Attachment" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotos(photos.filter((_, i) => i !== idx));
                          setIsDirty(true);
                        }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 shadow transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Form Actions footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/invoices')}
              className="h-11 px-6 rounded-xl border border-slate-250 bg-white font-bold text-xs hover:bg-slate-50 transition-colors text-slate-650"
            >
              Cancel
            </button>
            <div className="flex items-center space-x-2">
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="h-11 px-5 rounded-xl border border-slate-250 bg-white font-bold text-xs hover:bg-slate-50 transition-colors text-slate-700 flex items-center space-x-1.5"
              >
                <Save className="w-4.5 h-4.5 text-slate-450" />
                <span>Save</span>
              </button>
              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 active:scale-[0.99] flex items-center space-x-1.5 transition-all animate-pulseFast"
              >
                <Send className="w-4 h-4" />
                <span>Save & Send</span>
              </button>
            </div>
          </div>
        </form>

        {/* Right Preview column (45%) */}
        <div className="lg:col-span-5 hidden lg:block sticky top-20">
          <div className="bg-slate-100 border border-slate-200/50 p-4 rounded-2xl space-y-4 shadow-inner">
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Live Document Preview</span>
            <div className="scale-85 origin-top transform border border-slate-200 rounded-3xl overflow-hidden shadow-2xl bg-white max-w-full">
              <InvoicePreview invoice={mockInvoiceDataForPreview} companyData={company} />
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOMER SELECTOR MODAL */}
      {customerSelectorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl p-6 border border-slate-100 animate-slideUp">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-slate-800 text-sm">Select Client</h3>
              <button onClick={() => setCustomerSelectorOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search customers by name..."
              className="w-full h-10 px-4 rounded-xl border border-slate-200 text-xs mb-4 focus:outline-none focus:border-primary"
            />

            {/* Recents list */}
            {recentCustomers.length > 0 && !customerSearch && (
              <div className="mb-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Recent Choices</span>
                <div className="flex flex-wrap gap-2">
                  {recentCustomers.map((cust) => (
                    <button
                      key={cust.id}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(cust);
                        setCustomerSelectorOpen(false);
                      }}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-150 hover:border-primary hover:text-primary transition-all text-[11px] font-semibold rounded-lg text-slate-700"
                    >
                      {cust.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">All Customers</span>
            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 select-none">
              {customers.length === 0 ? (
                <p className="text-xs text-slate-450 italic py-3 text-center">No customers found.</p>
              ) : (
                customers.map((cust) => (
                  <button
                    key={cust.id}
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(cust);
                      setCustomerSelectorOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50/50 hover:bg-indigo-50 border border-transparent hover:border-primary/20 text-left transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-700">{cust.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{cust.email}</p>
                    </div>
                    <Check className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100" />
                  </button>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setCustomerSelectorOpen(false);
                setNewCustomerOpen(true);
              }}
              className="w-full mt-4 h-10 border border-dashed border-primary/40 text-primary hover:bg-indigo-50 rounded-xl font-bold text-xs flex items-center justify-center space-x-1 transition-colors"
            >
              <span>+ Create New Customer Profile</span>
            </button>
          </div>
        </div>
      )}

      {/* ITEM SELECTOR MODAL */}
      {itemSelectorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl p-6 border border-slate-100 animate-slideUp">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-slate-800 text-sm">Select Product / Service</h3>
              <button onClick={() => setItemSelectorOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search items by name..."
              className="w-full h-10 px-4 rounded-xl border border-slate-200 text-xs mb-4 focus:outline-none focus:border-primary"
            />

            {/* Recents list */}
            {recentItems.length > 0 && !itemSearch && (
              <div className="mb-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Frequently Used</span>
                <div className="flex flex-wrap gap-2">
                  {recentItems.map((catalogItem) => (
                    <button
                      key={catalogItem.id}
                      type="button"
                      onClick={() => handleAddItem(catalogItem)}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-150 hover:border-primary hover:text-primary transition-all text-[11px] font-semibold rounded-lg text-slate-700"
                    >
                      {catalogItem.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Full Catalog</span>
            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 select-none">
              {catalogItems.length === 0 ? (
                <p className="text-xs text-slate-455 italic py-3 text-center">No products found.</p>
              ) : (
                catalogItems.map((catItem) => (
                  <button
                    key={catItem.id}
                    type="button"
                    onClick={() => handleAddItem(catItem)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50/50 hover:bg-indigo-50 border border-transparent hover:border-primary/20 text-left transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-700">{catItem.name}</p>
                      <p className="text-[10px] text-slate-450 mt-0.5">{catItem.productCode || 'No SKU code'}</p>
                    </div>
                    <span className="font-extrabold text-xs text-primary">{formatAmount(catItem.price)}</span>
                  </button>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setItemSelectorOpen(false);
                setNewItemOpen(true);
              }}
              className="w-full mt-4 h-10 border border-dashed border-primary/40 text-primary hover:bg-indigo-50 rounded-xl font-bold text-xs flex items-center justify-center space-x-1 transition-colors"
            >
              <span>+ Create New Catalog Item</span>
            </button>
          </div>
        </div>
      )}

      {/* Custom form models popups */}
      {newCustomerOpen && (
        <CustomerFormModal
          onClose={() => setNewCustomerOpen(false)}
          onSuccess={(newCust) => {
            setSelectedCustomer(newCust);
            setNewCustomerOpen(false);
          }}
        />
      )}

      {newItemOpen && (
        <ItemFormModal
          onClose={() => setNewItemOpen(false)}
          onSuccess={(item) => {
            handleAddItem(item);
            setNewItemOpen(false);
          }}
        />
      )}
    </div>
  );
}

// Inline mock close icon for modals
function X(props) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
