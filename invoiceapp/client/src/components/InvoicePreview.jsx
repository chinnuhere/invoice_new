import React from 'react';
import { useSettingsStore } from '../store/settingsStore';

export default function InvoicePreview({ invoice, companyData }) {
  const formatAmount = useSettingsStore((state) => state.formatAmount);

  if (!invoice) return null;

  // Resolve customer info
  const customer = invoice.customer || {};
  const items = invoice.items || [];
  const company = companyData || invoice.company || (invoice.user?.company) || {};

  const formattedDate = invoice.date
    ? new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  const formattedDueDate = invoice.dueDate
    ? new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  const companyInitials = company.name
    ? company.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : 'CO';

  return (
    <div className="w-full max-w-[794px] min-h-[1000px] bg-white text-slate-800 p-8 md:p-12 mx-auto border border-slate-100 flex flex-col justify-between shadow-lg text-sm select-none">
      <div className="space-y-8">
        {/* Header Section */}
        <div className="flex justify-between items-start">
          {/* Logo or Initials */}
          <div>
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt="Company Logo"
                className="max-w-[120px] max-h-[80px] object-contain"
              />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-tr from-primary to-purple-500 rounded-xl flex items-center justify-center text-white font-extrabold text-2xl shadow-inner">
                {companyInitials}
              </div>
            )}
          </div>

          {/* Company details & document title */}
          <div className="text-right">
            <h1 className="text-3xl font-extrabold text-primary tracking-tight">{invoice.type || 'INVOICE'}</h1>
            <div className="mt-3 space-y-0.5 text-xs text-slate-500">
              <p className="font-bold text-slate-700 text-sm">{company.name || 'My Business'}</p>
              {company.phone && <p>Phone: {company.phone}</p>}
              {company.email && <p>Email: {company.email}</p>}
              {company.businessNumber && (
                <p>{company.abbreviation || 'TIN'}: {company.businessNumber}</p>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-0.5 bg-primary rounded-full w-full" />

        {/* Info Row (Bill To vs Invoice details) */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">BILL TO</span>
            <p className="font-bold text-slate-800 text-base">{customer.name || 'Walk-in Customer'}</p>
            <div className="mt-1 text-xs text-slate-500 space-y-0.5 leading-relaxed">
              {customer.email && <p>{customer.email}</p>}
              {customer.phone && <p>{customer.phone}</p>}
              {customer.address1 && <p>{customer.address1}</p>}
              {customer.address2 && <p>{customer.address2}</p>}
              {(customer.city || customer.state) && (
                <p>{[customer.city, customer.state, customer.zip].filter(Boolean).join(', ')}</p>
              )}
              {customer.country && <p>{customer.country}</p>}
            </div>
          </div>

          <div className="flex justify-end">
            <table className="text-xs text-slate-500">
              <tbody>
                <tr>
                  <td className="font-bold text-slate-700 pr-4 py-1 text-left">Document Number:</td>
                  <td className="text-right py-1">#{invoice.number}</td>
                </tr>
                <tr>
                  <td className="font-bold text-slate-700 pr-4 py-1 text-left">Issue Date:</td>
                  <td className="text-right py-1">{formattedDate}</td>
                </tr>
                {invoice.dueDate && (
                  <tr>
                    <td className="font-bold text-slate-700 pr-4 py-1 text-left">Due Date:</td>
                    <td className="text-right py-1">{formattedDueDate}</td>
                  </tr>
                )}
                <tr>
                  <td className="font-bold text-slate-700 pr-4 py-1 text-left">Status:</td>
                  <td className="text-right py-1">
                    <span className="inline-block px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-slate-100 text-slate-750 uppercase tracking-wider">
                      {invoice.status}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Items Table */}
        <div className="mt-6 border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-primary text-white text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Item & Description</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Price</th>
                {items.some(item => (item.discount || 0) > 0) && (
                  <th className="py-3 px-4 text-right">Discount</th>
                )}
                <th className="py-3 px-4 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-400 font-medium">No items listed.</td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      <p>{item.name}</p>
                    </td>
                    <td className="py-3.5 px-4 text-center">{item.quantity}</td>
                    <td className="py-3.5 px-4 text-right">{formatAmount(item.price)}</td>
                    {items.some(it => (it.discount || 0) > 0) && (
                      <td className="py-3.5 px-4 text-right text-red-500 font-semibold">
                        {(item.discount || 0) > 0 ? `-${formatAmount(item.discount)}` : '—'}
                      </td>
                    )}
                    <td className="py-3.5 px-4 text-right font-bold text-slate-800">
                      {formatAmount(item.lineTotal || (item.price * item.quantity - (item.discount || 0)))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Note and Totals row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          {/* Notes */}
          <div>
            {invoice.note && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Notes:</span>
                <p className="text-xs text-slate-500 italic leading-relaxed whitespace-pre-line">{invoice.note}</p>
              </div>
            )}
          </div>

          {/* Totals table */}
          <div className="flex flex-col items-end space-y-2 text-xs">
            <table className="w-full max-w-[280px]">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="py-1.5 font-medium text-slate-500">Subtotal:</td>
                  <td className="py-1.5 text-right font-bold text-slate-800">{formatAmount(invoice.subtotal)}</td>
                </tr>
                {invoice.taxRate > 0 && (
                  <tr className="border-b border-slate-100">
                    <td className="py-1.5 font-medium text-slate-500">Tax ({invoice.taxRate}%):</td>
                    <td className="py-1.5 text-right font-bold text-slate-800">{formatAmount(invoice.taxAmount)}</td>
                  </tr>
                )}
                {invoice.discount > 0 && (
                  <tr className="border-b border-slate-100">
                    <td className="py-1.5 font-medium text-slate-500">Discount:</td>
                    <td className="py-1.5 text-right font-bold text-red-500">-{formatAmount(invoice.discount)}</td>
                  </tr>
                )}
                <tr className="border-b-2 border-slate-200">
                  <td className="py-2.5 font-bold text-slate-800 text-sm">Total:</td>
                  <td className="py-2.5 text-right font-extrabold text-primary text-base">{formatAmount(invoice.total)}</td>
                </tr>
              </tbody>
            </table>

            {/* Amount Due Box */}
            <div className="w-full max-w-[280px] bg-primary text-white p-3 rounded-xl shadow-md shadow-primary/10 flex justify-between items-center mt-2">
              <span className="font-bold text-xs uppercase tracking-wider">Amount Due</span>
              <span className="font-extrabold text-base">{formatAmount(invoice.amountDue)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Signature & Footer */}
      <div className="mt-16 space-y-8">
        {/* Signatures */}
        {(invoice.mySignature || invoice.clientSig) && (
          <div className="grid grid-cols-2 gap-8 text-center pt-8 border-t border-slate-100">
            <div>
              {invoice.mySignature && (
                <div className="inline-flex flex-col items-center">
                  {company.signatureUrl ? (
                    <img
                      src={company.signatureUrl}
                      alt="Authorized Signature"
                      className="h-12 object-contain"
                    />
                  ) : (
                    <div className="h-12 border-b border-dashed border-slate-300 w-40" />
                  )}
                  <span className="text-xs font-semibold text-slate-600 mt-2 block">Authorized Signatory</span>
                </div>
              )}
            </div>
            <div>
              {invoice.clientSig && (
                <div className="inline-flex flex-col items-center">
                  <div className="h-12 border-b border-dashed border-slate-300 w-40" />
                  <span className="text-xs font-semibold text-slate-600 mt-2 block">Client Signature</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-slate-150 pt-4 flex justify-between items-center text-[10px] text-slate-400 font-medium tracking-wide">
          <span>Thank you for your business!</span>
          <span>Generated by InvoiceApp</span>
        </div>
      </div>
    </div>
  );
}
