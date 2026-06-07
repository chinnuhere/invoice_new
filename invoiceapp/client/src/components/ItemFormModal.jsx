import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Camera, ChevronDown, ChevronUp, Package, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { itemAPI, uploadAPI } from '../utils/api';

export default function ItemFormModal({ item, onClose, onSuccess }) {
  const queryClient = useQueryClient();
  const isEditMode = !!item;

  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [expandInventory, setExpandInventory] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      productCode: 'SKU-',
      description: '',
      price: 0,
      quantity: 1,
      discount: 0,
      unit: 'per piece',
      trackInventory: false,
      stock: 0,
      lowStockLimit: 10,
      saveForFuture: true
    }
  });

  const descriptionVal = watch('description', '');
  const trackInventory = watch('trackInventory');

  // Pre-fill values
  useEffect(() => {
    if (isEditMode && item) {
      setValue('name', item.name || '');
      setValue('productCode', item.productCode || 'SKU-');
      setValue('description', item.description || '');
      setValue('price', item.price || 0);
      setValue('saveForFuture', item.saveForFuture !== undefined ? item.saveForFuture : true);
      setValue('stock', item.stock || 0);
      setValue('trackInventory', item.stock !== null && item.stock !== undefined);
      if (item.photoUrl) setPhotoUrl(item.photoUrl);
    }
  }, [item, isEditMode, setValue]);

  // Mutations
  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = {
        name: data.name,
        productCode: data.productCode,
        price: parseFloat(data.price) || 0,
        description: data.description,
        photoUrl,
        saveForFuture: data.saveForFuture,
        stock: data.trackInventory ? parseInt(data.stock) : null
      };

      if (isEditMode) {
        return itemAPI.update(item.id, payload);
      } else {
        return itemAPI.create(payload);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['items']);
      toast.success(isEditMode ? 'Catalog item updated!' : 'Catalog item created!');
      if (onSuccess) onSuccess(data);
      onClose();
    },
    onError: () => {
      toast.error('Failed to save item');
    }
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const res = await uploadAPI.upload(file);
      setPhotoUrl(res.url);
      toast.success('Photo uploaded!');
    } catch (err) {
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-10 border-l border-slate-100 overflow-hidden animate-slideLeft">
        
        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="font-extrabold text-slate-800 text-sm">
            {isEditMode ? 'Edit Product Details' : 'New Product / Service'}
          </span>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-grow flex flex-col justify-between overflow-hidden">
          <div className="flex-grow p-6 overflow-y-auto space-y-5">
            
            {/* Basic Info */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Item Name *</label>
                <input
                  type="text"
                  placeholder="Enter product or service name..."
                  {...register('name', { required: 'Item name is required' })}
                  className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-sm transition-all font-bold text-slate-800"
                />
                {errors.name && <p className="mt-1 text-xs text-red-500 font-medium">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Product SKU / Code</label>
                <input
                  type="text"
                  placeholder="SKU-12345"
                  {...register('productCode')}
                  className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all font-mono"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-650">Description</label>
                  <span className="text-[9px] text-slate-400 font-bold">{descriptionVal.length} / 1000 chars</span>
                </div>
                <textarea
                  placeholder="Write item specifications, features, or service details..."
                  rows={3}
                  maxLength={1000}
                  {...register('description')}
                  className="w-full p-3.5 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-700 resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Pricing Section */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pricing & Units</span>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">Base Price *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      {...register('price', { required: 'Price is required' })}
                      className="w-full h-11 pl-7 pr-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all text-right font-bold"
                    />
                  </div>
                  {errors.price && <p className="mt-1 text-xs text-red-500 font-medium">{errors.price.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">Billing Unit</label>
                  <div className="relative">
                    <select
                      {...register('unit')}
                      className="w-full h-11 pl-4 pr-10 appearance-none bg-white rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                    >
                      <option value="per piece">per piece</option>
                      <option value="per kg">per kg</option>
                      <option value="per hour">per hour</option>
                      <option value="per day">per day</option>
                      <option value="custom">custom unit</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Photo upload */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Product Image</span>
              
              {photoUrl ? (
                <div className="relative w-full h-40 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                  <img src={photoUrl} alt="Product preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="absolute top-2.5 right-2.5 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow transition-colors"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div className="relative border-2 border-dashed border-slate-200 hover:border-primary hover:bg-slate-50/20 rounded-xl h-36 flex flex-col items-center justify-center transition-all cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  {uploadingPhoto ? (
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  ) : (
                    <div className="flex flex-col items-center space-y-1.5 text-slate-400">
                      <Camera className="w-6 h-6" />
                      <p className="text-xs font-semibold">Upload product thumbnail</p>
                      <p className="text-[10px]">PNG, JPG up to 5MB</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Inventory (Expandable) */}
            <div className="border border-slate-150 rounded-2xl overflow-hidden bg-slate-50/30">
              <button
                type="button"
                onClick={() => setExpandInventory(!expandInventory)}
                className="w-full px-4 py-3 flex items-center justify-between font-bold text-xs text-slate-700 bg-slate-55"
              >
                <div className="flex items-center space-x-2">
                  <Package className="w-4 h-4 text-primary" />
                  <span>Inventory Control</span>
                </div>
                {expandInventory ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>

              {expandInventory && (
                <div className="p-4 border-t border-slate-150 space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div>
                      <h6 className="text-xs font-bold text-slate-700">Track Catalog Inventory</h6>
                      <p className="text-[10px] text-slate-400">Deduct stock automatically when items are billed.</p>
                    </div>
                    <input
                      type="checkbox"
                      {...register('trackInventory')}
                      className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
                    />
                  </div>

                  {trackInventory && (
                    <div className="grid grid-cols-2 gap-3 animate-fadeIn">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Current Stock Level</label>
                        <input
                          type="number"
                          placeholder="0"
                          {...register('stock')}
                          className="w-full h-9 px-3 rounded-lg border border-slate-205 text-xs text-slate-750"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Low Stock Threshold</label>
                        <input
                          type="number"
                          placeholder="10"
                          {...register('lowStockLimit')}
                          className="w-full h-9 px-3 rounded-lg border border-slate-205 text-xs text-slate-750"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Future Toggle */}
            <div className="flex items-center justify-between bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <div>
                <h5 className="text-xs font-bold text-slate-700">Save for Future Invoices</h5>
                <p className="text-[10px] text-slate-400">Save this product in your library for quick selection.</p>
              </div>
              <input
                type="checkbox"
                {...register('saveForFuture')}
                className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
              />
            </div>

          </div>

          {/* Footer actions */}
          <div className="h-16 px-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-slate-250 bg-white font-bold text-xs hover:bg-slate-50 transition-colors text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 disabled:opacity-55 transition-all"
            >
              {mutation.isPending ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
