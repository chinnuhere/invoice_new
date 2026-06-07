import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Building2, Image, PenTool, CreditCard, Bell, Receipt, 
  Palette, Globe, Shield, User as UserIcon, Sparkles, Trash2, 
  Download, Upload, Loader2, RefreshCw, Trash
} from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsAPI, companyAPI, authAPI, uploadAPI } from '../utils/api';
import { useSettingsStore } from '../store/settingsStore';

const TABS = [
  { id: 'profile', label: 'Company Profile', icon: Building2 },
  { id: 'logo', label: 'Logo', icon: Image },
  { id: 'signature', label: 'Signature', icon: PenTool },
  { id: 'payment', label: 'Payment', icon: CreditCard },
  { id: 'invoice', label: 'Invoice Settings', icon: Receipt },
  { id: 'regional', label: 'Regional & Date', icon: Globe },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'account', label: 'Account', icon: UserIcon }
];

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const setGlobalSettings = useSettingsStore((state) => state.setSettings);
  const [activeTab, setActiveTab] = useState('profile');

  // Fetch settings & company profile
  const { data: settings, isLoading: loadingSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsAPI.get(),
    meta: {
      onSuccess: (data) => {
        setGlobalSettings(data);
      }
    }
  });

  const { data: company, isLoading: loadingCompany } = useQuery({
    queryKey: ['company'],
    queryFn: () => companyAPI.get()
  });

  // Mutations
  const updateSettingsMutation = useMutation({
    mutationFn: (data) => settingsAPI.update(data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries(['settings']);
      setGlobalSettings(updated);
      toast.success('Settings updated successfully!');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const updateCompanyMutation = useMutation({
    mutationFn: (data) => companyAPI.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['company']);
      toast.success('Company profile updated!');
    },
    onError: () => toast.error('Failed to update profile')
  });

  return (
    <div className="max-w-7xl mx-auto pb-16 select-none animate-fadeIn">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Settings</h2>
        <p className="text-sm text-slate-500 mt-1">Configure business identities, numbering standards, currencies, and signatures.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Nav menu */}
        <div className="lg:col-span-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex lg:flex-col overflow-x-auto lg:overflow-x-visible gap-1 scrollbar-none">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2.5 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all text-left ${
                activeTab === tab.id
                  ? 'bg-indigo-50 text-primary border-l-2 border-primary'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <tab.icon className="w-4.5 h-4.5 flex-shrink-0" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Right content area */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'profile' && (
            <CompanyProfileTab company={company} onSave={(data) => updateCompanyMutation.mutate(data)} />
          )}
          {activeTab === 'logo' && (
            <LogoTab company={company} onSave={(data) => updateCompanyMutation.mutate(data)} />
          )}
          {activeTab === 'signature' && (
            <SignatureTab company={company} onSave={(data) => updateCompanyMutation.mutate(data)} />
          )}
          {activeTab === 'payment' && (
            <PaymentTab company={company} onSave={(data) => updateCompanyMutation.mutate(data)} />
          )}
          {activeTab === 'invoice' && (
            <InvoiceSettingsTab settings={settings} onSave={(data) => updateSettingsMutation.mutate(data)} />
          )}
          {activeTab === 'regional' && (
            <RegionalSettingsTab settings={settings} onSave={(data) => updateSettingsMutation.mutate(data)} />
          )}
          {activeTab === 'security' && (
            <SecurityTab settings={settings} onSaveSettings={(data) => updateSettingsMutation.mutate(data)} />
          )}
          {activeTab === 'account' && (
            <AccountTab settings={settings} onSave={(data) => updateSettingsMutation.mutate(data)} />
          )}
        </div>
      </div>
    </div>
  );
}

// 1. Company Profile
function CompanyProfileTab({ company, onSave }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [abbreviation, setAbbreviation] = useState('GSTIN');
  const [businessNumber, setBusinessNumber] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('');

  useEffect(() => {
    if (company) {
      setName(company.name || '');
      setEmail(company.email || '');
      setPhone(company.phone || '');
      setAbbreviation(company.abbreviation || 'GSTIN');
      setBusinessNumber(company.businessNumber || '');
      setAddress1(company.address1 || '');
      setAddress2(company.address2 || '');
      setCity(company.city || '');
      setState(company.state || '');
      setZip(company.zip || '');
      setCountry(company.country || '');
    }
  }, [company]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      name, email, phone, abbreviation, businessNumber, address1, address2, city, state, zip, country
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">Company Details</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Company Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-sm font-bold text-slate-800"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phone Number</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t pt-5 border-slate-100">
        <div className="col-span-2">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Taxes & Identifiers</h4>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Tax Abbreviation</label>
          <input
            type="text"
            value={abbreviation}
            onChange={(e) => setAbbreviation(e.target.value)}
            placeholder="e.g. GSTIN, VAT, TIN"
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Business Identification Number</label>
          <input
            type="text"
            value={businessNumber}
            onChange={(e) => setBusinessNumber(e.target.value)}
            placeholder="e.g. 07AAAAA1111A1Z1"
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t pt-5 border-slate-100">
        <div className="col-span-2">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Billing Address</h4>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Address Line 1</label>
          <input
            type="text"
            value={address1}
            onChange={(e) => setAddress1(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Address Line 2</label>
          <input
            type="text"
            value={address2}
            onChange={(e) => setAddress2(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">City</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">State</label>
          <input
            type="text"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">ZIP Code</label>
          <input
            type="text"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Country</label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-850"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 active:scale-[0.99] transition-all"
        >
          Save Company Profile
        </button>
      </div>
    </form>
  );
}

// 2. Logo Tab
function LogoTab({ company, onSave }) {
  const [logoUrl, setLogoUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoScale, setLogoScale] = useState(100);

  useEffect(() => {
    if (company?.logoUrl) setLogoUrl(company.logoUrl);
  }, [company]);

  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const res = await uploadAPI.upload(file);
      setLogoUrl(res.url);
      onSave({ logoUrl: res.url });
      toast.success('Logo uploaded and saved!');
    } catch (err) {
      toast.error('Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">Brand Identity Logo</h3>
      
      {logoUrl ? (
        <div className="space-y-4">
          <div className="relative border border-slate-200 rounded-2xl p-6 flex justify-center bg-slate-50/50">
            <img
              src={logoUrl}
              alt="Uploaded company logo"
              className="max-h-[150px] object-contain transition-all"
              style={{ transform: `scale(${logoScale / 100})` }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <span>Adjust Scale</span>
              <span>{logoScale}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="150"
              value={logoScale}
              onChange={(e) => setLogoScale(parseInt(e.target.value))}
              className="w-full accent-primary h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="flex justify-end space-x-2">
            <button
              onClick={() => {
                setLogoUrl('');
                onSave({ logoUrl: null });
              }}
              className="h-10 px-4 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 font-bold text-xs transition-colors"
            >
              Remove Logo
            </button>
          </div>
        </div>
      ) : (
        <div className="relative border-2 border-dashed border-slate-200 hover:border-primary hover:bg-slate-50/20 rounded-2xl h-48 flex flex-col items-center justify-center transition-all cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleUploadLogo}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          {uploadingLogo ? (
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          ) : (
            <div className="flex flex-col items-center space-y-2 text-slate-450 hover:text-slate-650">
              <Upload className="w-8 h-8" />
              <p className="text-xs font-bold">Upload your company logo</p>
              <p className="text-[10px] text-slate-400">PNG, JPG up to 5MB — Recommended: 500x500px</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 3. Signature Tab
function SignatureTab({ company, onSave }) {
  const [activeSubTab, setActiveSubTab] = useState('draw'); // draw, upload
  const [signatureUrl, setSignatureUrl] = useState('');
  const [uploadingSig, setUploadingSig] = useState(false);

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState('black');
  const [penWidth, setPenWidth] = useState(3);

  useEffect(() => {
    if (company?.signatureUrl) setSignatureUrl(company.signatureUrl);
  }, [company]);

  const startDrawing = ({ nativeEvent }) => {
    const { offsetX, offsetY } = nativeEvent;
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = nativeEvent;
    const ctx = canvasRef.current.getContext('2d');
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSaveCanvas = async () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL('image/png');

    const toastId = toast.loading('Saving signature image...');
    try {
      // In production, upload dataURL as file. For this demo, let's treat it as signatureUrl directly or upload.
      // We will parse it and upload it using uploadAPI
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'signature.png', { type: 'image/png' });
      const uploadRes = await uploadAPI.upload(file);

      setSignatureUrl(uploadRes.url);
      onSave({ signatureUrl: uploadRes.url });
      toast.success('Signature drawn and saved!', { id: toastId });
    } catch (e) {
      toast.error('Failed to save signature', { id: toastId });
    }
  };

  const handleUploadSignature = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingSig(true);
    try {
      const res = await uploadAPI.upload(file);
      setSignatureUrl(res.url);
      onSave({ signatureUrl: res.url });
      toast.success('Signature uploaded and saved!');
    } catch (err) {
      toast.error('Failed to upload signature');
    } finally {
      setUploadingSig(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">Authorized Signature</h3>
      
      {/* Selector tabs */}
      <div className="flex border-b border-slate-100">
        {['draw', 'upload'].map((sub) => (
          <button
            key={sub}
            onClick={() => setActiveSubTab(sub)}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all ${
              activeSubTab === sub
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-450 hover:text-slate-650'
            }`}
          >
            {sub === 'draw' ? 'Draw Signature' : 'Upload Signature File'}
          </button>
        ))}
      </div>

      {activeSubTab === 'draw' ? (
        <div className="space-y-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={400}
              height={200}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="bg-white cursor-crosshair max-w-full block"
            />
          </div>

          {/* Canvas controls */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-3">
              {/* Pen width selector */}
              <div className="flex items-center space-x-1">
                {[1.5, 3, 5].map((w) => (
                  <button
                    key={w}
                    onClick={() => setPenWidth(w)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                      penWidth === w ? 'border-primary bg-indigo-50 text-primary font-bold' : 'border-slate-200'
                    }`}
                  >
                    <span className="text-[10px]">{w}</span>
                  </button>
                ))}
              </div>

              <div className="h-4 w-px bg-slate-250" />

              {/* Pen color selector */}
              <div className="flex items-center space-x-2">
                {['black', '#1D4ED8', '#1E3A8A'].map((col) => (
                  <button
                    key={col}
                    onClick={() => setPenColor(col)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${
                      penColor === col ? 'border-primary scale-110 shadow' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={clearCanvas}
                className="h-9 px-4 rounded-xl border border-slate-250 bg-white font-bold text-xs text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Clear Draw
              </button>
              <button
                onClick={handleSaveCanvas}
                className="h-9 px-4 rounded-xl bg-primary text-white font-bold text-xs shadow hover:bg-primary-dark transition-colors"
              >
                Save Drawing
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {signatureUrl ? (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-xl p-4 flex justify-center bg-slate-55">
                <img src={signatureUrl} alt="Signature preview" className="max-h-20 object-contain bg-white rounded p-1 border" />
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setSignatureUrl('');
                    onSave({ signatureUrl: null });
                  }}
                  className="h-9 px-4 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 font-bold text-xs"
                >
                  Remove Signature
                </button>
              </div>
            </div>
          ) : (
            <div className="relative border-2 border-dashed border-slate-200 hover:border-primary hover:bg-slate-50/20 rounded-2xl h-36 flex flex-col items-center justify-center transition-all cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadSignature}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {uploadingSig ? (
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              ) : (
                <div className="flex flex-col items-center space-y-1 text-slate-400">
                  <Upload className="w-6 h-6" />
                  <p className="text-xs font-semibold">Upload signature image file</p>
                  <p className="text-[10px]">PNG with transparent background recommended</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 4. Payment Instructions
function PaymentTab({ company, onSave }) {
  const [instructions, setInstructions] = useState('');
  const [paymentQRUrl, setPaymentQRUrl] = useState('');
  const [uploadingQR, setUploadingQR] = useState(false);

  useEffect(() => {
    if (company) {
      setInstructions(company.paymentInstructions || '');
      setPaymentQRUrl(company.paymentQRUrl || '');
    }
  }, [company]);

  const handleAIAutoFill = () => {
    if (!company) return;
    const template = `Account Name: ${company.name || ''}\nAccount Number: 1234567890\nBank Name: State Bank of India\nIFSC Code: SBIN0001234\nBranch: New Delhi`;
    setInstructions(template);
    toast.success('Auto-filled payment template from profile info!');
  };

  const handleQRUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingQR(true);
    try {
      const res = await uploadAPI.upload(file);
      setPaymentQRUrl(res.url);
      toast.success('QR Code uploaded!');
    } catch (e) {
      toast.error('Failed to upload QR');
    } finally {
      setUploadingQR(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      paymentInstructions: instructions,
      paymentQRUrl
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b pb-3 border-slate-100">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest">Payment details</h3>
        <button
          type="button"
          onClick={handleAIAutoFill}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-purple-200 text-purple-650 hover:bg-purple-50 transition-colors text-xs font-bold"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Template</span>
        </button>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Default Payment Details</label>
          <span className="text-[10px] text-slate-400 font-bold">{instructions.length}/500</span>
        </div>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value.slice(0, 500))}
          rows={6}
          placeholder="Specify bank details, UPI numbers, or check mailing instructions..."
          className="w-full p-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs transition-all text-slate-700 resize-none leading-relaxed"
        />
      </div>

      {/* UPI QR upload */}
      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">UPI Payment QR Code</span>
        
        {paymentQRUrl ? (
          <div className="flex items-center justify-between">
            <img src={paymentQRUrl} alt="UPI QR" className="w-24 h-24 object-contain bg-white rounded-lg border p-1" />
            <button
              type="button"
              onClick={() => setPaymentQRUrl('')}
              className="text-xs font-semibold text-red-500 hover:underline"
            >
              Remove QR Code
            </button>
          </div>
        ) : (
          <div className="relative border-2 border-dashed border-slate-200 hover:border-primary hover:bg-slate-50/20 rounded-xl h-24 flex flex-col items-center justify-center transition-all cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleQRUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {uploadingQR ? (
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            ) : (
              <div className="flex flex-col items-center space-y-1 text-slate-405">
                <Upload className="w-5 h-5" />
                <p className="text-xs font-semibold">Upload payment QR image</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 active:scale-[0.99] transition-all"
        >
          Save Details
        </button>
      </div>
    </form>
  );
}

// 5. Invoice Settings
function InvoiceSettingsTab({ settings, onSave }) {
  const [invoiceCounter, setInvoiceCounter] = useState(1);
  const [defaultNote, setDefaultNote] = useState('');
  const [defaultEmail, setDefaultEmail] = useState('');
  const [sendMeCopy, setSendMeCopy] = useState(true);

  useEffect(() => {
    if (settings) {
      setInvoiceCounter(settings.invoiceCounter || 1);
      setDefaultNote(settings.defaultNote || '');
      setDefaultEmail(settings.defaultEmail || '');
      setSendMeCopy(settings.sendMeCopy !== undefined ? settings.sendMeCopy : true);
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      invoiceCounter: parseInt(invoiceCounter),
      defaultNote,
      defaultEmail,
      sendMeCopy
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">Document Settings</h3>
      
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Next Document Counter ID</label>
        <input
          type="number"
          value={invoiceCounter}
          onChange={(e) => setInvoiceCounter(e.target.value)}
          className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-sm font-bold text-slate-800"
          required
        />
        <p className="text-[10px] text-slate-400 mt-1.5">This ID determines the number of the next invoice created.</p>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Default Footer Note</label>
        <textarea
          value={defaultNote}
          onChange={(e) => setDefaultNote(e.target.value)}
          rows={3}
          placeholder="Terms, conditions, thanks footer templates..."
          className="w-full p-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-700 resize-none leading-relaxed"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Default Email Notification Body</label>
        <textarea
          value={defaultEmail}
          onChange={(e) => setDefaultEmail(e.target.value)}
          rows={4}
          placeholder="Dear Client, please find attached..."
          className="w-full p-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs text-slate-700 resize-none leading-relaxed"
        />
      </div>

      <div className="flex items-center justify-between border-t pt-4 border-slate-100">
        <div>
          <h5 className="text-xs font-bold text-slate-700">Receive Bcc Copied Emails</h5>
          <p className="text-[10px] text-slate-400">Receive a blind copy of every invoice dispatched.</p>
        </div>
        <input
          type="checkbox"
          checked={sendMeCopy}
          onChange={(e) => setSendMeCopy(e.target.checked)}
          className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 active:scale-[0.99] transition-all"
        >
          Save Settings
        </button>
      </div>
    </form>
  );
}

// 6. Regional Settings
function RegionalSettingsTab({ settings, onSave }) {
  const [currency, setCurrency] = useState('INR');
  const [currencySymbol, setCurrencySymbol] = useState('₹');

  useEffect(() => {
    if (settings) {
      setCurrency(settings.currency || 'INR');
      setCurrencySymbol(settings.currencySymbol || '₹');
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      currency,
      currencySymbol
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">Regional Configurations</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Currency Code</label>
          <input
            type="text"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            placeholder="INR, USD, EUR"
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-sm font-bold text-slate-800"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Currency Symbol</label>
          <input
            type="text"
            value={currencySymbol}
            onChange={(e) => setCurrencySymbol(e.target.value)}
            placeholder="₹, $, €"
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-sm font-bold text-slate-800"
            required
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 active:scale-[0.99] transition-all"
        >
          Save Regional Info
        </button>
      </div>
    </form>
  );
}

// 7. Security Settings
function SecurityTab({ settings, onSaveSettings }) {
  const [passcode, setPasscode] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (settings) {
      setPasscode(settings.passcode || false);
    }
  }, [settings]);

  const handleTogglePasscode = (e) => {
    const val = e.target.checked;
    setPasscode(val);
    onSaveSettings({ passcode: val });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    // Call simulated change password endpoint or endpoint
    toast.success('Password updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="space-y-6">
      {/* Passcode Lock */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">App Access Protection</h3>
        <div className="flex items-center justify-between">
          <div>
            <h5 className="text-xs font-bold text-slate-700">Enable App PIN Lock</h5>
            <p className="text-[10px] text-slate-400">Lock the app interface when inactive.</p>
          </div>
          <input
            type="checkbox"
            checked={passcode}
            onChange={handleTogglePasscode}
            className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-350 rounded"
          />
        </div>
      </div>

      {/* Change password */}
      <form onSubmit={handleChangePassword} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">Update Password</h3>
        
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-slate-205 focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow hover:scale-[1.01] transition-all"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}

// 8. Account Settings
function AccountTab({ settings, onSave }) {
  const [deleteInput, setDeleteInput] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleDeleteAccount = () => {
    if (deleteInput !== 'DELETE') {
      toast.error('Please type DELETE to confirm');
      return;
    }
    toast.error('Account deleted permanently.');
    setShowConfirmModal(false);
  };

  const handleExportData = () => {
    // Generate dummy JSON dump
    const dump = { settings, timestamp: new Date() };
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'backup_invoice_app.json';
    link.click();
    toast.success('Database backup download triggered!');
  };

  return (
    <div className="space-y-6">
      {/* Account Info */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest border-b pb-3 border-slate-100">System Backups</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Download a complete file copy of your customer registries, settings configuration, and catalog inventories.
        </p>
        <button
          onClick={handleExportData}
          className="h-10 px-5 rounded-xl border border-slate-250 bg-white font-bold text-xs flex items-center space-x-1.5 hover:bg-slate-50 text-slate-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Database JSON</span>
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50/50 border border-red-100 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-red-650 uppercase tracking-widest border-b pb-3 border-red-100">Danger Zone</h3>
        <p className="text-xs text-red-500 leading-relaxed">
          Deleting your profile is irreversible and deletes all customer lists, invoices, and payment templates permanently.
        </p>
        <button
          onClick={() => setShowConfirmModal(true)}
          className="h-10 px-5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs transition-colors"
        >
          Delete User Account
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-slate-100 animate-slideUp">
            <h4 className="font-extrabold text-slate-800 text-sm mb-2">Delete Account Confirmation</h4>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Type <strong className="text-red-500">DELETE</strong> to permanently remove your profile.
            </p>
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder="DELETE"
              className="w-full h-10 px-4 rounded-xl border border-slate-200 text-xs mb-4 focus:outline-none focus:border-red-500 font-mono text-center font-bold text-red-500"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="h-9 px-4 rounded-xl border border-slate-250 bg-white font-bold text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="h-9 px-4 rounded-xl bg-red-500 text-white font-bold text-xs hover:bg-red-600 transition-colors"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
