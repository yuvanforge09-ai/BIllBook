import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { ArrowLeft, Edit2, Trash2, FileText, ChevronRight, Download, MessageCircle, Plus } from 'lucide-react';
import Modal from './Modal';
import { formatCurrency } from '../utils/whatsapp';
import { formatMonthYear } from '../utils/dateUtils';
import WhatsAppModal from './WhatsAppModal';
import { exportBillToPDF } from '../utils/pdfExport';

const ProfileDetail = ({ customerId }) => {
  const { state, dispatch, showToast, logActivity } = useAppContext();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activeBillModal, setActiveBillModal] = useState(null);
  const [isImgModalOpen, setIsImgModalOpen] = useState(false);

  const customer = state.customers.find(c => c.id === customerId);
  const bills = state.bills.filter(b => b.customerId === customerId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (!customer) return null;

  const currentMonth = new Date().toISOString().split('T')[0].substring(0, 7); // '2026-03' format
  const currentMonthFormatted = `${new Date().getMonth() + 1}-${new Date().getFullYear()}`;

  const latestBill = bills[0];

  const handleDelete = () => {
    // delete customer and their bills
    const newCustomers = state.customers.filter(c => c.id !== customer.id);
    const newBills = state.bills.filter(b => b.customerId !== customer.id);
    dispatch({ type: 'SET_CUSTOMERS', payload: newCustomers });
    dispatch({ type: 'SET_BILLS', payload: newBills });
    logActivity('profile_deleted', `Deleted profile and bills: ${customer.name}`);
    showToast('🗑 Profile deleted');
    dispatch({ type: 'SET_TAB', payload: 'profiles' });
  };

  const handleExportPDF = async (bill) => {
    showToast('Generating PDF...', 'info');
    const success = await exportBillToPDF(`hidden-bill-capture-${bill.id}`, bill, customer, state.settings);
    if(success) {
      logActivity('pdf_exported', `PDF exported for ${customer.name}`);
      showToast('✅ PDF downloaded!', 'success');
    } else {
      showToast('⚠️ Failed to generate PDF', 'error');
    }
  };

  // Avatar helper
  const getAvatarColor = (name) => {
    const colors = ['bg-red-100 text-red-600', 'bg-blue-100 text-blue-600', 'bg-green-100 text-green-600', 'bg-yellow-100 text-yellow-600', 'bg-purple-100 text-purple-600'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  return (
    <div className="pb-8 space-y-4 animate-in slide-in-from-right-4 duration-300">
      <div className="flex justify-between items-center mb-6 bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <button onClick={() => dispatch({ type: 'SET_TAB', payload: 'profiles' })} className="p-2 text-gray-500 hover:text-gray-900 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold hidden md:block text-gray-800">Profile</h1>
        </div>
        <button 
          onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-profile-${customer.id}` })}
          className="bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-xl font-[600] flex items-center gap-2 transition-colors border border-primary/20"
        >
          <Edit2 className="w-4 h-4" /> Edit Profile
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-red-50 to-orange-50 z-0"></div>
        <div className={`w-28 h-28 rounded-full flex items-center justify-center font-bold text-4xl mb-4 z-10 border-4 border-white shadow-md ${getAvatarColor(customer.name)}`}>
          {customer.idProofImage ? (
            <img 
              src={customer.idProofImage} 
              alt="ID" 
              className="w-full h-full object-cover rounded-full cursor-pointer hover:opacity-90 transition-opacity" 
              onClick={() => setIsImgModalOpen(true)}
            />
          ) : (
            customer.name.charAt(0).toUpperCase()
          )}
        </div>
        {customer.idProofImage && (
          <button 
            onClick={() => setIsImgModalOpen(true)}
            className="text-xs text-blue-600 font-bold mb-3 hover:underline tracking-wide uppercase bg-blue-50 px-3 py-1 rounded-full z-10"
          >
            View ID Proof
          </button>
        )}
        <h2 className="text-2xl font-bold text-gray-900 z-10 tracking-tight">{customer.name}</h2>
        <p className="text-gray-500 font-medium mt-1 z-10">{customer.countryCode} {customer.phone}</p>
        
        <div className="flex gap-2 mt-4 z-10 w-full animate-in slide-in-from-bottom-4 fade-in">
           <div className="flex-1 bg-gray-50 border border-gray-100 rounded-xl p-3">
             <div className="text-xs text-gray-500 font-medium mb-1">Total Bills</div>
             <div className="text-lg font-bold text-gray-800">{bills.length}</div>
           </div>
           <div className="flex-1 bg-red-50 border border-red-100 rounded-xl p-3">
             <div className="text-xs text-red-600 font-medium mb-1">Total Due</div>
             <div className="text-lg font-bold text-red-700 tracking-tight flex items-center justify-center gap-1">
               {formatCurrency(bills.reduce((sum, b) => b.paymentStatus !== 'paid' ? sum + b.outstandingBalance : sum, 0))}
             </div>
           </div>
        </div>
      </div>

      {customer.notes && (
        <div className="bg-yellow-50 p-4 rounded-2xl border border-yellow-200/60 shadow-inner">
          <h3 className="text-sm font-bold text-yellow-800 flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4" /> Internal Notes
          </h3>
          <p className="text-sm text-yellow-900/90 whitespace-pre-wrap font-medium">{customer.notes}</p>
        </div>
      )}

      <div className="pt-2">
        <h3 className="text-lg font-bold text-gray-800 mb-3 ml-2 flex items-center gap-2">
          <span className="w-2 h-6 bg-primary rounded-full inline-block"></span> Current Bill
        </h3>
        {latestBill ? (
          <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden group">
             {/* hidden capture div */}
             <div id={`hidden-bill-capture-${latestBill.id}`} className="absolute top-[-9999px] left-[-9999px] bg-white p-8 w-[800px] text-black border-2 border-gray-200">
                <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-gray-200">
                  <div>
                    <h1 className="text-4xl font-bold text-[#E53935] tracking-tight">{state.settings.businessName || 'INVOICE'}</h1>
                    <p className="text-gray-500 font-medium mt-2">Bill No. #{latestBill.id.substring(0, 8).toUpperCase()}</p>
                  </div>
                  <div className="text-right bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-1">Billing Month</p>
                    <p className="font-bold text-xl">{formatMonthYear(latestBill.monthYear)}</p>
                    <div className="mt-3 pt-3 border-t border-gray-200">
                       <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-1">Due Date</p>
                       <p className="font-bold text-red-600">{latestBill.dueDate}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mb-8">
                  <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-2">Billed To:</p>
                  <p className="font-bold text-2xl mb-1">{customer.name}</p>
                  <p className="font-medium text-lg text-gray-600">{customer.countryCode} {customer.phone}</p>
                </div>
                
                <table className="w-full text-left mb-8 border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600 text-sm font-bold uppercase tracking-wider">
                      <th className="p-4 border-b-2 border-gray-300">Description</th>
                      <th className="p-4 border-b-2 border-gray-300 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestBill.categories.map((c, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-4 border-b border-gray-200 font-medium text-lg">{c.name}</td>
                        <td className="p-4 border-b border-gray-200 text-right font-bold text-lg">₹{c.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex justify-end bg-gray-50 p-6 rounded-2xl border border-gray-200 w-[400px] ml-auto">
                  <div className="w-full">
                    <div className="flex justify-between py-2"><span className="text-gray-600 font-medium text-lg">Subtotal:</span><span className="font-bold text-xl">₹{latestBill.subTotal}</span></div>
                    {latestBill.previousBalance > 0 && (
                       <div className="flex justify-between py-2"><span className="text-gray-600 font-medium text-lg">Previous Arrears:</span><span className="font-bold text-xl text-yellow-600">+₹{latestBill.previousBalance}</span></div>
                    )}
                    <div className="flex justify-between py-4 border-t-2 border-gray-300 mt-2"><span className="font-bold text-2xl uppercase tracking-wider">Grand Total:</span><span className="font-bold text-3xl text-gray-900">₹{latestBill.grandTotal}</span></div>
                    <div className="flex justify-between py-2 mt-4"><span className="text-gray-600 font-medium text-lg">Amount Paid:</span><span className="font-bold text-xl text-green-600">-₹{latestBill.amountPaid}</span></div>
                    <div className="flex justify-between py-4 border-t-2 border-gray-300 mt-2 bg-red-50 -mx-6 px-6 -mb-6 rounded-b-2xl"><span className="font-bold text-xl text-red-600 uppercase">Amount Due:</span><span className="font-bold text-3xl text-red-600">₹{latestBill.outstandingBalance}</span></div>
                  </div>
                </div>
                <div className="mt-16 text-center text-gray-400 font-medium">
                   Generated automatically using BillBook 
                </div>
             </div>

             <div className="p-5 relative cursor-pointer group-hover:bg-gray-50 transition-colors" onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${latestBill.id}` })}>
               <div className="flex justify-between items-start mb-5">
                 <div>
                   <p className="font-bold text-gray-900 text-lg tracking-tight mb-1">{formatMonthYear(latestBill.monthYear)}</p>
                   <p className="text-sm font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md inline-block">Due: {latestBill.dueDate}</p>
                 </div>
                 {latestBill.paymentStatus === 'paid' ? (
                   <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-green-200 shadow-sm uppercase tracking-wide">PAID</span>
                 ) : latestBill.outstandingBalance > 0 && latestBill.isOverdue ? (
                   <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 shadow-sm uppercase tracking-wide">OVERDUE</span>
                 ) : latestBill.paymentStatus === 'partial' ? (
                   <span className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-orange-200 shadow-sm uppercase tracking-wide">PARTIAL</span>
                 ) : (
                   <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-200 shadow-sm uppercase tracking-wide">UNPAID</span>
                 )}
               </div>
               
               <div className="flex items-end justify-between bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                 <div>
                   <p className="text-[11px] text-gray-500 uppercase tracking-widest font-bold mb-1">Total Outstanding</p>
                   <p className={`text-3xl font-bold tracking-tight ${latestBill.outstandingBalance > 0 ? (latestBill.isOverdue ? 'text-red-600' : 'text-orange-600') : 'text-green-600'}`}>
                     {formatCurrency(latestBill.outstandingBalance)}
                   </p>
                 </div>
                 <div className="text-right">
                   <p className="text-[11px] text-gray-400 uppercase tracking-widest font-bold mb-1">Grand Total</p>
                   <p className="text-xl font-bold text-gray-400">{formatCurrency(latestBill.grandTotal)}</p>
                 </div>
               </div>
             </div>
             
             <div className="border-t border-gray-100 bg-white grid grid-cols-2 text-sm font-medium">
                <button 
                  className="py-4 text-blue-600 hover:bg-blue-50 transition-colors flex justify-center items-center gap-2 border-r border-gray-100 uppercase tracking-wide text-xs font-bold"
                  onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${latestBill.id}` })}
                >
                  <Edit2 className="w-4 h-4" /> Edit Bill
                </button>
                <div className="grid grid-cols-2 divide-x divide-gray-100">
                  <button 
                    className="py-4 text-gray-600 hover:bg-gray-50 transition-colors flex justify-center items-center tooltip-trigger group/btn"
                    onClick={() => handleExportPDF(latestBill)}
                    title="Download PDF"
                  >
                    <Download className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  </button>
                  <button 
                    className="py-4 text-white bg-green-500 hover:bg-green-600 transition-colors flex justify-center items-center group/btn"
                    onClick={() => setActiveBillModal(latestBill)}
                    title="Send WhatsApp Reminder"
                  >
                    <MessageCircle className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  </button>
                </div>
             </div>
          </div>
        ) : (
          <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm">
             <div className="bg-red-50 p-4 rounded-full mb-4">
               <FileText className="w-8 h-8 text-primary" />
             </div>
             <p className="font-bold text-gray-800 text-lg">No bills generated</p>
             <p className="text-sm text-gray-500 mt-1 mb-5 font-medium max-w-[200px]">Create the first bill for this customer manually</p>
             <button 
               onClick={() => {
                 dispatch({ type: 'SET_TAB', payload: `new-bill-${customer.id}` });
               }}
               className="bg-primary hover:bg-[#c62828] text-white px-6 py-3 rounded-xl font-bold transition-all shadow border border-[#c62828] flex gap-2 items-center"
             >
               <Plus className="w-5 h-5" /> Create First Bill
             </button>
          </div>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-bold text-gray-800 mb-3 ml-2 flex items-center gap-2">
           <span className="w-2 h-6 bg-gray-400 rounded-full inline-block"></span> Past Bills
        </h3>
        {bills.length <= 1 ? (
          <p className="text-center py-8 text-gray-500 bg-gray-50 rounded-2xl border border-gray-200 border-dashed font-medium text-sm">No past bills to show</p>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
            {bills.slice(1).map(bill => (
              <div key={bill.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => dispatch({ type: 'SET_TAB', payload: `edit-bill-${bill.id}` })}>
                <div>
                  <p className="font-semibold text-gray-800">{formatMonthYear(bill.monthYear)}</p>
                  <p className="text-sm font-bold text-gray-500 mt-1">{formatCurrency(bill.grandTotal)}</p>
                </div>
                <div className="flex items-center gap-4">
                  {bill.paymentStatus === 'paid' ? (
                   <span className="text-green-600 text-[10px] font-bold uppercase tracking-widest bg-green-50 px-2 py-1 rounded">Paid</span>
                  ) : bill.outstandingBalance > 0 && bill.isOverdue ? (
                    <span className="text-red-600 text-[10px] font-bold uppercase tracking-widest bg-red-50 px-2 py-1 rounded">Overdue</span>
                  ) : (
                    <span className="text-orange-600 text-[10px] font-bold uppercase tracking-widest bg-orange-50 px-2 py-1 rounded">Partial</span>
                  )}
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-10 mb-8 border-t border-gray-100 mt-8">
        <button 
          onClick={() => setIsDeleteModalOpen(true)}
          className="w-full py-4 text-red-500 border-2 border-red-100 hover:bg-red-50 hover:border-red-200 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
        >
          <Trash2 className="w-5 h-5" /> Delete Profile Permanently
        </button>
      </div>

      {/* Modals */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Profile">
        <div className="space-y-4 pt-2">
          <p className="text-gray-700 font-medium">Delete <strong className="font-bold text-gray-900 border-b-2 border-red-200">{customer.name}</strong>? All their bills and payment history will also be <strong className="text-red-500">permanently deleted</strong>. This action cannot be undone.</p>
          <div className="flex gap-3 pt-6 border-t mt-4">
            <button 
              onClick={() => setIsDeleteModalOpen(false)}
              className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold transition-colors border border-gray-200 shadow-sm"
            >
              Cancel
            </button>
            <button 
              onClick={handleDelete}
              className="flex-1 py-3.5 bg-[#E53935] hover:bg-red-700 text-white rounded-xl font-bold transition-colors shadow-sm active:scale-95"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isImgModalOpen} onClose={() => setIsImgModalOpen(false)} title="ID Proof Document">
        <div className="flex justify-center p-2 bg-gray-50 rounded-xl border border-gray-200 1">
          <img src={customer.idProofImage} alt="ID Full" className="max-w-full h-auto max-h-[60vh] rounded-lg shadow-sm" />
        </div>
        <button onClick={() => setIsImgModalOpen(false)} className="w-full mt-5 py-3.5 bg-white border border-gray-300 hover:bg-gray-50 rounded-xl font-bold text-gray-800 transition-colors shadow-sm">Close Full View</button>
      </Modal>

      <WhatsAppModal 
        isOpen={!!activeBillModal}
        onClose={() => setActiveBillModal(null)}
        customer={customer}
        bill={activeBillModal}
        elementIdToCapture={activeBillModal ? `hidden-bill-capture-${activeBillModal.id}` : null}
      />
    </div>
  );
};

export default ProfileDetail;
