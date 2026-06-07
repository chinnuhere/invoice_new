import { create } from 'zustand';

export const useSettingsStore = create((set, get) => ({
  settings: {
    currency: "INR",
    currencySymbol: "₹",
    language: "en",
    timezone: "Asia/Kolkata",
    dateFormat: "DD MMM YYYY",
    passcode: false,
    sendMeCopy: true,
    dueDays: 14,
    defaultNote: "",
    defaultEmail: "",
    overdueOnDue: false,
    overdueAfter3: false,
    overdueAfter7: false,
    invoiceCounter: 1
  },
  setSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings }
  })),
  formatAmount: (amount) => {
    const symbol = get().settings.currencySymbol || "₹";
    const val = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
    return `${symbol}${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}));
