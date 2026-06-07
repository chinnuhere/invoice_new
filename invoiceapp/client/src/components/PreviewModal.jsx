import React, { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useReactToPrint } from 'react-to-print';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { X, Printer, Download, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { invoiceAPI } from '../utils/api';
import InvoicePreview from './InvoicePreview';
import SendModal from './SendModal';

export default function PreviewModal({ invoiceId, onClose }) {
  const componentRef = useRef();
  const [pdfLoading, setPdfLoading] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);

  // Fetch invoice details
  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', invoiceId],
    queryFn: () => invoiceAPI.getOne(invoiceId),
    enabled: !!invoiceId
  });

  // Printing handler via react-to-print
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  // PDF download using html2canvas & jsPDF
  const handleDownloadPDF = async () => {
    if (!invoice) return;
    setPdfLoading(true);
    try {
      const input = componentRef.current;
      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Invoice-${invoice.number || 'DOC'}.pdf`);
      toast.success('PDF downloaded successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF');
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex justify-center items-start overflow-y-auto p-4 md:py-8 select-none">
        <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col my-auto animate-slideUp border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="h-16 px-6 border-b border-slate-150 flex items-center justify-between bg-slate-50/50">
            <span className="font-bold text-slate-800 text-sm">Invoice Preview</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrint}
                disabled={isLoading}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 transition-colors"
                title="Print Document"
              >
                <Printer className="w-5 h-5" />
              </button>
              <button
                onClick={handleDownloadPDF}
                disabled={isLoading || pdfLoading}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 transition-colors flex items-center justify-center"
                title="Download PDF"
              >
                {pdfLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-grow p-4 md:p-8 bg-[#F8FAFC] flex items-center justify-center overflow-x-auto min-h-[500px]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center space-y-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <span className="text-xs font-semibold text-slate-400">Loading invoice preview...</span>
              </div>
            ) : (
              <div ref={componentRef} className="w-full">
                <InvoicePreview invoice={invoice} />
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="h-16 px-6 border-t border-slate-150 flex items-center justify-between bg-slate-50/50">
            <button
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-slate-250 bg-white font-bold text-xs hover:bg-slate-50 transition-colors text-slate-650"
            >
              Close
            </button>
            <button
              onClick={() => setShowSendModal(true)}
              disabled={isLoading}
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 disabled:opacity-55 flex items-center space-x-2 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Send Invoice</span>
            </button>
          </div>
        </div>
      </div>

      {showSendModal && (
        <SendModal
          invoice={invoice}
          onClose={() => setShowSendModal(false)}
        />
      )}
    </>
  );
}
