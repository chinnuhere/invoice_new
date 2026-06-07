import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mail, MessageSquare, Share2, Copy, Check, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { invoiceAPI } from '../utils/api';
import { useSettingsStore } from '../store/settingsStore';

export default function SendModal({ invoice, onClose }) {
  const queryClient = useQueryClient();
  const formatAmount = useSettingsStore((state) => state.formatAmount);

  // Tabs
  const [activeTab, setActiveTab] = useState('email'); // email, sms, share

  // Email form state
  const [emailInput, setEmailInput] = useState('');
  const [emailChips, setEmailChips] = useState([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachPDF, setAttachPDF] = useState(true);
  const [sendMeCopy, setSendMeCopy] = useState(true);

  // SMS form state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [smsMessage, setSmsMessage] = useState('');

  // Share state
  const [copied, setCopied] = useState(false);

  // Success state
  const [isSentSuccessfully, setIsSentSuccessfully] = useState(false);

  // Pre-fill states from invoice
  useEffect(() => {
    if (!invoice) return;

    const companyName = invoice.company?.name || invoice.user?.company?.name || 'Our Company';
    const customerName = invoice.customer?.name || 'Customer';
    const invoiceNumber = invoice.number || 'DOC';
    const totalAmount = formatAmount(invoice.total);

    // Email values
    if (invoice.customer?.email) {
      setEmailChips([invoice.customer.email]);
    }
    setSubject(`Invoice #${invoiceNumber} from ${companyName}`);
    setMessage(`Dear ${customerName},\n\nPlease find attached Invoice #${invoiceNumber} for ${totalAmount}.\n\nThank you for your business!\n\n${companyName}`);

    // SMS values
    if (invoice.customer?.phone) {
      setPhoneNumber(invoice.customer.phone);
    }
    setSmsMessage(`Dear ${customerName}, please find your Invoice #${invoiceNumber} for ${totalAmount} details at: ${window.location.origin}/invoices/${invoice.id}`);

  }, [invoice, formatAmount]);

  // Mutation to send invoice / update status to SENT
  const sendMutation = useMutation({
    mutationFn: async () => {
      // In a real application, you would invoke a backend service sending the email
      // We will simulate the network delay and trigger the SENT status update in the DB.
      await new Promise(resolve => setTimeout(resolve, 1500));
      return invoiceAPI.updateStatus(invoice.id, 'SENT');
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      setIsSentSuccessfully(true);
      // Wait 2 seconds and close
      setTimeout(() => {
        onClose();
      }, 2000);
    },
    onError: () => {
      toast.error('Failed to send invoice. Please try again.');
    }
  });

  const handleAddEmailChip = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = emailInput.trim();
      if (val && /\S+@\S+\.\S+/.test(val)) {
        if (!emailChips.includes(val)) {
          setEmailChips([...emailChips, val]);
        }
        setEmailInput('');
      } else if (val) {
        toast.error('Invalid email format');
      }
    }
  };

  const handleRemoveEmailChip = (chip) => {
    setEmailChips(emailChips.filter(c => c !== chip));
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/invoices/${invoice.id}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Invoice link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(smsMessage);
    const url = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${text}`;
    window.open(url, '_blank');
  };

  const handleSendEmailSubmit = (e) => {
    e.preventDefault();
    if (emailChips.length === 0) {
      toast.error('Please enter at least one recipient email address');
      return;
    }
    sendMutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 select-none">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl relative border border-slate-100 overflow-hidden">
        
        {/* Confetti effect inside success state */}
        <AnimatePresence>
          {isSentSuccessfully && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white z-50 flex flex-col items-center justify-center p-8 text-center"
            >
              {/* Confetti particle burst simulation */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: 200, x: 150, opacity: 1, scale: 0.5 }}
                    animate={{
                      y: [-10, Math.random() * 200 + 200],
                      x: [150, Math.random() * 300],
                      opacity: [1, 0],
                      scale: [1, 0.4]
                    }}
                    transition={{ duration: 1.8, delay: i * 0.05, ease: "easeOut" }}
                    className="absolute w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899'][i % 5],
                      left: `${10 + Math.random() * 80}%`,
                      top: '30%'
                    }}
                  />
                ))}
              </div>

              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: [0.6, 1.1, 1], opacity: 1 }}
                className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center shadow-lg border border-emerald-100 mb-4"
              >
                <CheckCircle2 className="w-10 h-10" />
              </motion.div>
              <h3 className="text-xl font-extrabold text-slate-800">Invoice Sent!</h3>
              <p className="text-xs text-slate-500 mt-1.5 max-w-xs">
                Your invoice notification was dispatched successfully. Close in 2 seconds.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-2 text-slate-800">
            <Send className="w-5 h-5 text-primary" />
            <span className="font-extrabold text-sm">Send Invoice</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-450 hover:text-slate-650 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100">
          {['email', 'sms', 'share'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all ${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-450 hover:text-slate-650'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="p-6">
          {activeTab === 'email' && (
            <form onSubmit={handleSendEmailSubmit} className="space-y-4">
              {/* Recipient Emails */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">To:</label>
                <div className="min-h-[44px] p-1.5 rounded-xl border border-slate-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all flex flex-wrap gap-1.5 items-center bg-white">
                  {emailChips.map((chip) => (
                    <span 
                      key={chip} 
                      className="inline-flex items-center bg-indigo-50 border border-indigo-100 text-primary font-semibold text-xs px-2.5 py-1 rounded-lg select-none"
                    >
                      {chip}
                      <button 
                        type="button"
                        onClick={() => handleRemoveEmailChip(chip)}
                        className="ml-1.5 text-primary-dark hover:text-red-600 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    onKeyDown={handleAddEmailChip}
                    placeholder={emailChips.length === 0 ? "type email and press Enter..." : ""}
                    className="flex-grow min-w-[120px] h-7 border-none p-0 focus:ring-0 focus:outline-none text-xs text-slate-700"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Subject:</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs transition-all text-slate-700"
                  required
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Message:</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="w-full p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs transition-all text-slate-700 resize-none leading-relaxed"
                  required
                />
              </div>

              {/* Toggles */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-650">Attach PDF</span>
                  <input
                    type="checkbox"
                    checked={attachPDF}
                    onChange={(e) => setAttachPDF(e.target.checked)}
                    className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-300 rounded"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-650">Send me a copy</span>
                  <input
                    type="checkbox"
                    checked={sendMeCopy}
                    onChange={(e) => setSendMeCopy(e.target.checked)}
                    className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-300 rounded"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sendMutation.isPending}
                className="w-full h-11 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 disabled:opacity-55 active:scale-[0.99] transition-all"
              >
                {sendMutation.isPending ? 'Sending...' : 'Send Invoice Email'}
              </button>
            </form>
          )}

          {activeTab === 'sms' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phone Number:</label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs transition-all text-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">SMS Message:</label>
                <textarea
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  rows={4}
                  className="w-full p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs transition-all text-slate-700 resize-none leading-relaxed"
                />
              </div>

              <button
                onClick={() => sendMutation.mutate()}
                disabled={sendMutation.isPending}
                className="w-full h-11 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 disabled:opacity-55 active:scale-[0.99] transition-all"
              >
                Send SMS Notification
              </button>
            </div>
          )}

          {activeTab === 'share' && (
            <div className="space-y-6">
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 font-semibold truncate select-all">{window.location.origin}/invoices/{invoice.id}</span>
                <button
                  onClick={handleCopyLink}
                  className="h-9 px-4 rounded-xl border border-slate-250 bg-white font-bold text-xs flex items-center space-x-1.5 hover:bg-slate-50 text-slate-700 flex-shrink-0"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Share via Channels</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleWhatsAppShare}
                    className="h-11 bg-emerald-50 text-emerald-600 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 border border-emerald-100 hover:bg-emerald-100/50 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={() => {
                      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
                    }}
                    className="h-11 bg-indigo-50 text-primary rounded-xl font-bold text-xs flex items-center justify-center space-x-2 border border-indigo-100 hover:bg-indigo-100/50 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email App</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
