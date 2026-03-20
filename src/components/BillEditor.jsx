import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { ArrowLeft, Save, Download, MessageCircle, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { exportBillToPDF } from '../utils/pdfExport';
import WhatsAppModal from './WhatsAppModal';
import Modal from './Modal';
import HiddenBillTemplate from './HiddenBillTemplate';
import { formatCurrency } from '../utils/whatsapp';

const BillEditor = ({ activeTabParams }) => {
  const { state, dispatch, showToast, logActivity } = useAppContext();
  
  // Parse mode from activeTab, e.g., 'new-bill-abc' or 'edit-bill-xyz'
  const isNew = activeTabParams.startsWith('new-bill-');
  const paramId = activeTabParams.replace('new-bill-', '').replace('edit-bill-', '');

  const [customer, setCustomer] = useState(null);
  const [bill, setBill] = useState(null);

  const [categories, setCategories] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [previousBalance, setPreviousBalance] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [amountPaid, setAmountPaid] = useState(0);
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [monthYear, setMonthYear] = useState('');

  const [activeBillModal, setActiveBillModal] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  
  useEffect(() => {
    if (isNew) {
      const cust = state.customers.find(c => c.id === paramId);
      if (!cust) return;
      setCustomer(cust);
      
      const today = new Date();
      const m = today.getMonth() + 1;
      const y = today.getFullYear();
      
      setMonthYear(`${m}-${y}`);
      
      const lastDay = new Date(y, m, 0).getDate();
      const dday = cust.useEndOfMonth ? lastDay : (cust.customDueDay || 1);
      const targetDate = new Date(y, m - 1, Math.min(dday, lastDay));
      setDueDate(targetDate.toISOString().split('T')[0]);
      
      // Calculate previous balance from all unpaid bills
      const prevBal = state.bills
        .filter(b => b.customerId === cust.id && b.paymentStatus !== 'paid')
        .reduce((sum, b) => sum + b.outstandingBalance, 0);
        
      setPreviousBalance(prevBal);
      setCategories([{ id: crypto.randomUUID(), name: '', amount: 0 }]);
    } else {
      const existing = state.bills.find(b => b.id === paramId);
      if (!existing) return;
      const cust = state.customers.find(c => c.id === existing.customerId);
      setCustomer(cust);
      setBill(existing);
      
      setCategories(existing.categories.map(c => ({...c}))); // deep copy
      setPreviousBalance(existing.previousBalance);
      setPaymentStatus(existing.paymentStatus);
      setAmountPaid(existing.amountPaid);
      setNotes(existing.notes || '');
      setDueDate(existing.dueDate);
      setMonthYear(existing.monthYear);
    }
  }, [isNew, paramId, state.customers, state.bills]);

  useEffect(() => {
    const total = categories.reduce((s, c) => s + (Number(c.amount) || 0), 0);
    setSubTotal(total);
    setGrandTotal(total + (Number(previousBalance) || 0));
  }, [categories, previousBalance]);

  if (!customer) return null;

  const handleApplyTemplate = (e) => {
    const tmplId = e.target.value;
    if (!tmplId) return;
    const tmpl = state.templates.find(t => t.id === tmplId);
    if (!tmpl) return;
    
    if (confirm(`Replace all items with '${tmpl.name}' template?`)) {
      setCategories(tmpl.categories.map(c => ({ ...c, id: crypto.randomUUID() })));
      e.target.value = ''; // reset dropdown
      showToast('✅ Template applied!', 'success');
    } else {
      e.target.value = '';
    }
  };

  const saveAsTemplate = () => {
    if (!templateName.trim()) {
      showToast('⚠️ Enter template name', 'error');
      return;
    }
    const cleanCats = categories.filter(c => c.name.trim() !== '');
    if (cleanCats.length === 0) {
      showToast('⚠️ Add at least one named category', 'error');
      return;
    }
    
    const newTemplate = {
      id: crypto.randomUUID(),
      name: templateName.trim(),
      categories: cleanCats.map(({name, amount}) => ({name, amount: Number(amount)})),
      createdAt: new Date().toISOString()
    };
    
    dispatch({ type: 'SET_TEMPLATES', payload: [newTemplate, ...state.templates] });
    showToast(`✅ Template '${newTemplate.name}' saved!`);
    setIsTemplateModalOpen(false);
    setTemplateName('');
  };

  const handleSaveBill = (exportPdf = false, openWa = false) => {
    const validCategories = categories.filter(c => c.name.trim() !== '');
    if (validCategories.length === 0) {
      showToast('⚠️ Please add at least one item to bill', 'error');
      return null;
    }

    const outstandingBalance = paymentStatus === 'paid' ? 0 : grandTotal - (Number(amountPaid) || 0);
    
    const newBillData = {
      id: isNew ? crypto.randomUUID() : paramId,
      customerId: customer.id,
      monthYear,
      dueDate,
      categories: validCategories,
      subTotal,
      previousBalance: Number(previousBalance) || 0,
      grandTotal,
      paymentStatus: paymentStatus === 'paid' ? 'paid' : (Number(amountPaid) > 0 ? 'partial' : 'unpaid'),
      amountPaid: paymentStatus === 'paid' ? grandTotal : (Number(amountPaid) || 0),
      outstandingBalance,
      isOverdue: new Date(dueDate) < new Date() && paymentStatus !== 'paid',
      notes,
      createdAt: isNew ? new Date().toISOString() : bill.createdAt,
      updatedAt: new Date().toISOString()
    };

    let newBills;
    if (isNew) {
      newBills = [newBillData, ...state.bills];
      logActivity('bill_created', `Bill created for ${customer.name} (${monthYear})`);
    } else {
      newBills = state.bills.map(b => b.id === paramId ? newBillData : b);
      if (newBillData.paymentStatus === 'paid' && bill.paymentStatus !== 'paid') {
        logActivity('payment_marked', `Payment completed for ${customer.name} (₹${grandTotal})`);
      }
    }

    dispatch({ type: 'SET_BILLS', payload: newBills });
    setBill(newBillData); // update local state so pdf/wa captures updated version
    showToast(isNew ? '✅ Bill saved' : '✅ Bill saved');
    
    if (exportPdf) {
      setTimeout(() => {
        exportBillToPDF(`hidden-bill-capture-editor-${newBillData.id}`, newBillData, customer, state.settings).then(() => {
           showToast('✅ PDF downloaded!', 'success');
        });
      }, 500);
    }
    if (openWa) {
      setTimeout(() => {
        setActiveBillModal(true);
      }, 500);
    }
    
    // Auto navigate away if only saving
    if (!exportPdf && !openWa) {
      // dispatch({ type: 'SET_TAB', payload: `profile-detail-${customer.id}` }); // Wait, maybe stay on editor to allow further actions
    }
    return newBillData;
  };

  const updateCategory = (id, field, value) => {
    setCategories(categories.map(c => c.id === id ? { ...c, [field]: value } : c));
  };
  const addCategoryRow = () => setCategories([...categories, { id: crypto.randomUUID(), name: '', amount: 0 }]);
  const removeCategoryRow = (id) => setCategories(categories.filter(c => c.id !== id));

  return (
    <div className="pb-28 pt-4 px-4 bg-white min-h-[100vh] absolute top-0 left-0 right-0 z-[50] border-b animate-in slide-in-from-right-4 duration-300">
      <div className="max-w-screen-xl mx-auto">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-5">
          <button 
            onClick={() => dispatch({ type: 'SET_TAB', payload: `profile-detail-${customer.id}` })}
            className="p-2 -ml-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">{isNew ? 'New Bill' : 'Edit Bill'}</h1>
            <p className="text-sm font-medium text-gray-500 truncate">{customer.name} · {monthYear}</p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto space-y-5">
          
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-blue-50/70 p-4 rounded-2xl border border-blue-100 shadow-inner">
            <select 
              onChange={handleApplyTemplate} 
              className="w-full sm:flex-1 border border-blue-200 bg-white rounded-xl p-3 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 font-semibold text-gray-700 shadow-sm transition-all"
            >
              <option value="">📋 Apply saved template</option>
              {state.templates.map(t => (
                <option key={t.id} value={t.id}>{t.name} (₹{t.categories.reduce((s, c) => s + Number(c.amount), 0)})</option>
              ))}
            </select>
            <button 
              onClick={() => setIsTemplateModalOpen(true)}
              className="w-full sm:w-auto bg-white hover:bg-blue-600 hover:text-white text-blue-600 px-5 py-3 rounded-xl font-bold text-sm shadow-sm border border-blue-200 hover:border-blue-600 transition-all whitespace-nowrap"
            >
              Save as Template
            </button>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 shadow-inner">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 px-1">Bill Items</h3>
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_100px_44px] gap-2 mb-2 pb-2 border-b border-gray-200 text-xs font-bold text-gray-500 px-1 uppercase tracking-wider">
                <div>Item Description</div>
                <div className="text-right pr-2">Amount (₹)</div>
                <div></div>
              </div>
              
              {categories.map((c, i) => (
                <div key={c.id} className="grid grid-cols-[1fr_100px_44px] gap-2 items-center bg-white p-2.5 rounded-xl border border-gray-200 shadow-sm group transition-all focus-within:ring-2 focus-within:ring-primary focus-within:border-primary">
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => updateCategory(c.id, 'name', e.target.value)}
                    placeholder="e.g. Rent, Electricity"
                    className="w-full border-transparent bg-transparent rounded p-1.5 outline-none font-semibold text-gray-800 placeholder-gray-400 text-sm sm:text-base"
                  />
                  <input
                    type="number"
                    value={c.amount === 0 ? '' : c.amount}
                    onChange={(e) => updateCategory(c.id, 'amount', e.target.value)}
                    className="w-full text-right bg-transparent border-transparent rounded-lg p-1.5 outline-none font-bold text-lg text-gray-700 font-mono tracking-tight"
                    placeholder="0"
                  />
                  <button 
                    onClick={() => removeCategoryRow(c.id)}
                    className="w-11 h-11 flex items-center justify-center rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              
              <button 
                onClick={addCategoryRow}
                className="w-full py-3.5 mt-3 bg-white border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-primary hover:border-red-200 hover:bg-red-50 transition-all font-bold flex items-center justify-center gap-2 shadow-sm text-sm"
              >
                <Plus className="w-5 h-5" /> Add Category
              </button>
            </div>
          </div>

          <div className="bg-white border-2 border-gray-100 text-right p-5 py-6 rounded-2xl shadow-sm">
            <div className="w-full sm:w-80 ml-auto space-y-4">
              <div className="flex justify-between items-center text-gray-600 font-semibold px-2">
                <span>Sub-total:</span>
                <span className="text-xl font-mono text-gray-800">₹{subTotal}</span>
              </div>
              
              <div className="flex justify-between items-center text-gray-600 group rounded-xl p-2 bg-gray-50 border border-gray-100">
                <div className="flex flex-col text-left pl-1">
                  <span className="font-bold text-sm text-gray-700 block">Previous Balance:</span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mt-0.5">Carried Over</span>
                </div>
                <input
                  type="number"
                  value={previousBalance === 0 ? '' : previousBalance}
                  onChange={(e) => setPreviousBalance(e.target.value)}
                  className="w-28 text-right bg-white rounded-lg p-2.5 border-2 border-gray-200 outline-none focus:ring-4 focus:ring-orange-50 focus:border-orange-400 font-bold text-lg text-orange-600 font-mono transition-all"
                  placeholder="0"
                />
              </div>
              
              <div className="flex justify-between items-center text-gray-900 border-t-2 border-gray-200 pt-5 mt-3 px-2">
                <span className="font-bold text-xl uppercase tracking-wider text-gray-700">Grand Total:</span>
                <span className="text-4xl font-extrabold text-[#E53935] tracking-tighter shadow-sm font-mono">₹{grandTotal}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-5 space-y-5 shadow-inner">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-widest px-1">Payment Status</label>
              <div className="flex rounded-xl p-1.5 bg-gray-200/80 gap-1.5 shadow-inner border border-gray-200/50">
                <button
                  onClick={() => { setPaymentStatus('unpaid'); setAmountPaid(0); }}
                  className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all ${paymentStatus === 'unpaid' ? 'bg-white text-red-600 shadow-sm border border-red-100' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                >
                  Unpaid
                </button>
                <button
                  onClick={() => setPaymentStatus('partial')}
                  className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all ${paymentStatus === 'partial' ? 'bg-white text-yellow-600 shadow-sm border border-yellow-100' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                >
                  Partial
                </button>
                <button
                  onClick={() => { setPaymentStatus('paid'); setAmountPaid(grandTotal); }}
                  className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${paymentStatus === 'paid' ? 'bg-[#22C55E] text-white shadow-md border border-[#1ea851]' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${paymentStatus === 'paid' ? 'text-white' : 'text-transparent hidden'}`} />
                  Paid Full
                </button>
              </div>
            </div>
            
            {paymentStatus === 'partial' && (
              <div className="flex flex-col gap-2 pt-3 animate-in fade-in slide-in-from-top-4 border-t border-gray-200">
                <label className="text-xs font-bold text-gray-600 uppercase tracking-widest px-1">Amount Paid (<span className="text-yellow-600">Partial</span>)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500 text-2xl pb-1">₹</span>
                  <input
                    type="number"
                    value={amountPaid === 0 ? '' : amountPaid}
                    max={grandTotal}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full pl-11 pr-4 py-4 rounded-xl border-2 border-gray-300 outline-none focus:ring-4 focus:ring-yellow-50 focus:border-yellow-400 text-2xl font-bold font-mono shadow-sm bg-white"
                    placeholder="0"
                  />
                </div>
                <div className="text-right mt-1 px-1 flex justify-between items-center bg-red-50 p-3 rounded-xl border border-red-100">
                  <span className="text-sm font-bold text-red-800 uppercase tracking-widest">Remaining Due: </span>
                  <span className="text-2xl font-bold text-red-600 font-mono tracking-tight">₹{Math.max(0, grandTotal - (Number(amountPaid) || 0))}</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Bill Month</label>
              <input
                 type="text"
                 value={monthYear}
                 onChange={(e) => setMonthYear(e.target.value)}
                 className="w-full p-4 border border-gray-200 rounded-xl bg-white font-bold text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-primary"
                 placeholder="MM-YYYY"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Due Date</label>
              <input
                 type="date"
                 value={dueDate}
                 onChange={(e) => setDueDate(e.target.value)}
                 className="w-full p-4 border border-gray-200 rounded-xl bg-white font-bold text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Internal Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-gray-100 bg-white transition-colors text-sm font-medium shadow-sm"
              rows={2}
              placeholder="Private notes (not shown on bill PDF)"
            />
          </div>
        </div>

        {/* Floating Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] p-4 z-40">
           <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row gap-3">
             <div className="flex gap-3 flex-1">
               <button 
                 onClick={() => handleSaveBill(false)}
                 className="flex-1 py-4 bg-gray-900 border border-gray-900 hover:bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98]"
               >
                 <Save className="w-5 h-5 opacity-90" /> <span className="text-base uppercase tracking-wider">Save Bill</span>
               </button>
             </div>
             
             <div className="flex gap-3 align-center">
               <button 
                 onClick={() => handleSaveBill(true, false)}
                 className="flex-1 sm:w-auto px-6 py-4 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
               >
                 <Download className="w-5 h-5" /> <span className="sm:hidden md:inline uppercase tracking-wider text-sm">PDF</span>
               </button>
               <button 
                 onClick={() => handleSaveBill(false, true)}
                 className="flex-1 sm:w-auto px-6 py-4 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                 title="Save & Send WhatsApp"
               >
                 <MessageCircle className="w-5 h-5" /> <span className="sm:hidden md:inline uppercase tracking-wider text-sm">Send WA</span>
               </button>
             </div>
           </div>
        </div>

        {/* Modals */}
        <Modal isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} title="Save as Template">
          <div className="space-y-4 pt-2">
            <label className="block text-sm font-semibold text-gray-700 ml-1">Template Name</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. Standard Monthly Package"
              className="w-full border border-gray-300 rounded-xl p-3 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 font-medium bg-gray-50 focus:bg-white"
            />
            <p className="text-xs text-gray-500 ml-1 font-medium bg-blue-50 p-2 rounded-lg border border-blue-100">
              Only items with non-empty names and their current amounts will be saved.
            </p>
            <div className="flex gap-3 pt-4 border-t mt-4">
              <button onClick={() => setIsTemplateModalOpen(false)} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold text-gray-700">Cancel</button>
              <button onClick={saveAsTemplate} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-white shadow-sm">Save Template</button>
            </div>
          </div>
        </Modal>

        {bill && (
          <HiddenBillTemplate id={`hidden-bill-capture-editor-${bill.id}`} bill={bill} customer={customer} settings={state.settings} />
        )}

        {/* Form state if no bill saved yet */}
        {!bill && isNew && (
           <HiddenBillTemplate 
             id={`hidden-bill-capture-editor-temp`} 
             bill={{
               id: 'temporary',
               customerId: customer.id,
               monthYear,
               dueDate,
               categories: categories.filter(c => c.name.trim() !== ''),
               subTotal,
               previousBalance: Number(previousBalance) || 0,
               grandTotal,
               paymentStatus,
               amountPaid: paymentStatus === 'paid' ? grandTotal : (Number(amountPaid) || 0),
               outstandingBalance: paymentStatus === 'paid' ? 0 : grandTotal - (Number(amountPaid) || 0),
               isOverdue: false,
               notes
             }} 
             customer={customer} 
             settings={state.settings} 
           />
        )}

        {activeBillModal && (bill || isNew) && (
          <WhatsAppModal 
            isOpen={activeBillModal}
            onClose={() => setActiveBillModal(false)}
            customer={customer}
            bill={bill || {
              id: 'temporary',
              monthYear,
              dueDate,
              grandTotal,
              outstandingBalance: paymentStatus === 'paid' ? 0 : grandTotal - (Number(amountPaid) || 0)
            }}
            elementIdToCapture={bill ? `hidden-bill-capture-editor-${bill.id}` : `hidden-bill-capture-editor-temp`}
          />
        )}
      </div>
    </div>
  );
};

export default BillEditor;
