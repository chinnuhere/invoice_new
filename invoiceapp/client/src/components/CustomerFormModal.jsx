import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Mail, Phone, MapPin, Building, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { customerAPI } from '../utils/api';

export default function CustomerFormModal({ customer, onClose, onSuccess }) {
  const queryClient = useQueryClient();
  const isEditMode = !!customer;

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      additionalInfo: '',
      tin: '',
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: '',
      country: 'India',
      sameShipping: true,
      shipping_address1: '',
      shipping_address2: '',
      shipping_city: '',
      shipping_state: '',
      shipping_zip: '',
      shipping_country: 'India'
    }
  });

  const sameShipping = watch('sameShipping');

  // Pre-fill values if edit mode
  useEffect(() => {
    if (isEditMode && customer) {
      Object.keys(customer).forEach(key => {
        setValue(key, customer[key] || '');
      });
    }
  }, [customer, isEditMode, setValue]);

  // Mutations
  const mutation = useMutation({
    mutationFn: (data) => {
      if (isEditMode) {
        return customerAPI.update(customer.id, data);
      } else {
        return customerAPI.create(data);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['customers']);
      toast.success(isEditMode ? 'Customer updated successfully!' : 'Customer created successfully!');
      if (onSuccess) onSuccess(data);
      onClose();
    },
    onError: () => {
      toast.error('Failed to save customer');
    }
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-10 border-l border-slate-100 overflow-hidden animate-slideLeft">
        
        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="font-extrabold text-slate-800 text-sm">
            {isEditMode ? 'Edit Customer Details' : 'New Customer Profile'}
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
            
            {/* Customer Name */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Customer Name *</label>
              <input
                type="text"
                placeholder="Full name or Business entity..."
                {...register('name', { required: 'Customer name is required' })}
                className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-sm transition-all font-bold text-slate-850"
              />
              {errors.name && <p className="mt-1 text-xs text-red-500 font-medium">{errors.name.message}</p>}
            </div>

            {/* Contact Details */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Contact Details</span>
              
              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Email Address</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="client@business.com"
                    {...register('email')}
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Phone Number</label>
                <div className="flex gap-2">
                  <select 
                    className="h-11 px-3 bg-white rounded-xl border border-slate-205 text-xs text-slate-700 focus:outline-none"
                    defaultValue="+91"
                  >
                    <option value="+91">+91 🇮🇳</option>
                    <option value="+1">+1 🇺🇸</option>
                    <option value="+44">+44 🇬🇧</option>
                    <option value="+971">+971 🇦🇪</option>
                  </select>
                  <input
                    type="tel"
                    placeholder="98765 43210"
                    {...register('phone')}
                    className="flex-grow h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Additional Notes</label>
                <textarea
                  placeholder="Billing terms, payment terms, or client descriptions..."
                  rows={2}
                  {...register('additionalInfo')}
                  className="w-full p-3.5 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-700 resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Business Details */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Business Details</span>
              <label className="block text-xs font-semibold text-slate-650 mb-1.5">GSTIN / TIN / Business Number</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Building className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. 07AAAAA1111A1Z1"
                  {...register('tin')}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                />
              </div>
            </div>

            {/* Billing Address */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Billing Address</span>
              
              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Address Line 1</label>
                <input
                  type="text"
                  placeholder="Street details, building number..."
                  {...register('address1')}
                  className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Address Line 2 (Optional)</label>
                <input
                  type="text"
                  placeholder="Suite, apartment, area info..."
                  {...register('address2')}
                  className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">City</label>
                  <input
                    type="text"
                    placeholder="e.g. New Delhi"
                    {...register('city')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">State</label>
                  <input
                    type="text"
                    placeholder="e.g. Delhi"
                    {...register('state')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">ZIP Code</label>
                  <input
                    type="text"
                    placeholder="110001"
                    {...register('zip')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">Country</label>
                  <input
                    type="text"
                    placeholder="India"
                    {...register('country')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>
              </div>

              {/* Same Shipping Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-650">Shipping address same as billing</span>
                <input
                  type="checkbox"
                  {...register('sameShipping')}
                  className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
                />
              </div>
            </div>

            {/* Shipping Address (Conditional) */}
            {!sameShipping && (
              <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4 animate-fadeIn">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Shipping Address</span>

                <div>
                  <label className="block text-xs font-semibold text-slate-655 mb-1.5">Address Line 1</label>
                  <input
                    type="text"
                    placeholder="Delivery street details..."
                    {...register('shipping_address1')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-655 mb-1.5">Address Line 2 (Optional)</label>
                  <input
                    type="text"
                    placeholder="Suite, apartment, area info..."
                    {...register('shipping_address2')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-655 mb-1.5">City</label>
                    <input
                      type="text"
                      placeholder="City"
                      {...register('shipping_city')}
                      className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-655 mb-1.5">State</label>
                    <input
                      type="text"
                      placeholder="State"
                      {...register('shipping_state')}
                      className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-655 mb-1.5">ZIP Code</label>
                    <input
                      type="text"
                      placeholder="ZIP Code"
                      {...register('shipping_zip')}
                      className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-655 mb-1.5">Country</label>
                    <input
                      type="text"
                      placeholder="Country"
                      {...register('shipping_country')}
                      className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-750 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}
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
              {mutation.isPending ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
