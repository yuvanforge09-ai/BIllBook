import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Edit2, Download, MessageCircle } from 'lucide-react';
import { formatCurrency } from '../utils/whatsapp';
import { formatMonthYear } from '../utils/dateUtils';
import WhatsAppModal from './WhatsAppModal';
import { exportBillToPDF } from '../utils/pdfExport';
import HiddenBillTemplate from './HiddenBillTemplate';

const BillCard = ({ bill }) => {
  const { state, dispatch, showToast, logActivity } = useAppContext();
  const [activeBillModal, setActiveBillModal] = useState(false);
  
  const customer = state.customers.find(c => c.id === bill.customerId);
  if (!customer) return null;

  const handleExportPDF = async () => {
    showToast('Generating PDF...', 'info');
    const success = await exportBillToPDF(`hidden-bill-capture-card-${bill.id}`, bill, customer, state.settings);
    if(success) {
      logActivity('pdf_exported', `PDF exported for ${customer.name}`);
      showToast('✅ PDF downloaded!', 'success');
    } else {
      showToast('⚠️ Failed to generate PDF', 'error');
    }
  };

  const isOverdue = bill.outstandingBalance > 0 && bill.isOverdue;

  return (
    <>
      <HiddenBillTemplate id={`hidden-bill-capture-card-${bill.id}`} bill={bill} customer={customer} settings={state.settings} />
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 relative group transition-all hover:border-primary/30 hover:shadow-md mb-3 flex flex-col">
        {/* Overdue badge */}
        {isOverdue && (
          <div className="absolute -top-1 -right-4 bg-[#EF4444] text-white text-[8px] font-bold px-7 py-1 rotate-45 shadow-sm tracking-[0.2em] uppercase origin-top-right z-10 border-b border-red-600">
            Overdue
          </div>
        )}

        {/* Card Header */}
        <div className="p-4 pb-0 flex justify-between items-start cursor-pointer" onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${bill.id}` })}>
          <div className="flex-1 min-w-0 pr-4">
            <h3 className="font-bold text-gray-900 truncate text-[15px] hover:text-primary transition-colors">{customer.name}</h3>
            <p className="text-xs text-gray-500 font-medium truncate mt-0.5">{customer.countryCode} {customer.phone}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-gray-600">{formatMonthYear(bill.monthYear)}</p>
            <p className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mt-1">Due {bill.dueDate}</p>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 cursor-pointer" onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${bill.id}` })}>
          <div className="flex justify-between items-end bg-gray-50 p-3 rounded-xl border border-gray-100">
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Grand Total</p>
              <p className="text-lg font-bold text-gray-500 tracking-tight">{formatCurrency(bill.grandTotal)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Outstanding</p>
              <p className={`text-2xl font-bold tracking-tight ${bill.outstandingBalance > 0 ? (bill.isOverdue ? 'text-red-600' : 'text-orange-600') : 'text-green-600'}`}>
                {formatCurrency(bill.outstandingBalance)}
              </p>
            </div>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="border-t border-gray-100 flex items-stretch mt-auto">
          <div className="px-4 flex items-center justify-center border-r border-gray-100 w-28 flex-shrink-0 cursor-pointer" onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${bill.id}` })}>
            {bill.paymentStatus === 'paid' ? (
              <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded w-full text-center text-[10px] font-bold border border-green-200 uppercase tracking-widest">Paid</span>
            ) : isOverdue ? (
              <span className="bg-red-50 text-red-600 px-2.5 py-1 rounded w-full text-center text-[10px] font-bold border border-red-200 uppercase tracking-widest">Overdue</span>
            ) : bill.paymentStatus === 'partial' ? (
              <span className="bg-orange-50 text-orange-600 px-2.5 py-1 rounded w-full text-center text-[10px] font-bold border border-orange-200 uppercase tracking-widest">Partial</span>
            ) : (
              <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded w-full text-center text-[10px] font-bold border border-gray-200 uppercase tracking-widest">Unpaid</span>
            )}
          </div>
          
          <div className="flex flex-1">
             <button 
                className="flex-1 py-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors flex justify-center items-center group/btn"
                onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${bill.id}` })}
                title="Edit Bill"
              >
                <Edit2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
              </button>
              <button 
                className="flex-1 py-3 text-gray-500 hover:text-gray-900 border-l border-r border-gray-100 hover:bg-gray-50 transition-colors flex justify-center items-center group/btn"
                onClick={handleExportPDF}
                title="Download PDF"
              >
                <Download className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
              </button>
              <button 
                className="flex-1 py-3 text-green-500 hover:text-green-700 hover:bg-green-50 transition-colors flex justify-center items-center group/btn rounded-br-2xl"
                onClick={() => setActiveBillModal(true)}
                title="Send WhatsApp Reminder"
              >
                <MessageCircle className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
              </button>
          </div>
        </div>
      </div>
      
      {activeBillModal && (
        <WhatsAppModal 
          isOpen={activeBillModal}
          onClose={() => setActiveBillModal(false)}
          customer={customer}
          bill={bill}
          elementIdToCapture={`hidden-bill-capture-card-${bill.id}`}
        />
      )}
    </>
  );
};

export default BillCard;
