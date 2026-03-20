import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Users, ArrowUpRight, AlertCircle, FileText, CheckCircle, UserPlus, Download, MessageCircle } from 'lucide-react';
import { formatCurrency, getWhatsAppLink } from '../utils/whatsapp';
import { formatRelativeTime } from '../utils/dateUtils';

const Dashboard = () => {
  const { state, dispatch } = useAppContext();

  // Summary Metrics
  const totalOutstanding = state.bills
    .filter(b => b.paymentStatus !== 'paid')
    .reduce((sum, b) => sum + b.outstandingBalance, 0);
    
  const totalCustomers = state.customers.length;
  
  const currentMonth = new Date().toISOString().split('T')[0].substring(0, 7);
  const billsThisMonth = state.bills.filter(b => {
    const [m, y] = b.monthYear.split('-');
    const mStr = m.padStart(2, '0');
    return `${y}-${mStr}` === currentMonth;
  });
  const billsDueThisMonth = billsThisMonth.filter(b => b.paymentStatus !== 'paid');
  
  const overdueBills = state.bills.filter(b => b.outstandingBalance > 0 && b.isOverdue);

  // Reminders check
  const today = new Date();
  const currentDay = today.getDate();
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const showReminders = (lastDayOfMonth - currentDay) <= 2;
  
  const unpaidCustomers = state.customers.filter(c => 
    state.bills.some(b => b.customerId === c.id && b.paymentStatus !== 'paid')
  );

  const getActivityIcon = (type) => {
    switch(type) {
      case 'bill_created': return <FileText className="w-4 h-4 text-blue-500"/>;
      case 'payment_marked': return <CheckCircle className="w-4 h-4 text-green-500"/>;
      case 'profile_added': return <UserPlus className="w-4 h-4 text-purple-500"/>;
      case 'pdf_exported': return <Download className="w-4 h-4 text-orange-500"/>;
      case 'reminder_sent': return <MessageCircle className="w-4 h-4 text-teal-500"/>;
      default: return <FileText className="w-4 h-4 text-gray-500"/>;
    }
  };

  return (
    <div className="pb-24 space-y-6 pt-2 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-sm font-medium text-gray-500 mt-0.5">{state.settings.businessName || 'Welcome back'}</p>
        </div>
        <div className="w-12 h-12 bg-red-50 text-[#E53935] rounded-full flex items-center justify-center border border-red-100 shadow-sm">
           <span className="font-bold text-xl">{(state.settings.businessName || 'B').charAt(0).toUpperCase()}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Outstanding */}
        <div 
          onClick={() => dispatch({ type: 'SET_TAB', payload: 'bills' })}
           className="bg-blue-50 p-4 rounded-2xl border border-blue-100 cursor-pointer shadow-sm hover:shadow-md transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-blue-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-200 transition-colors shadow-inner border border-blue-200">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] font-bold text-blue-600/80 uppercase tracking-widest mb-0.5 relative z-10">Total Outstanding</p>
          <p className="text-2xl sm:text-3xl font-bold text-blue-900 tracking-tight relative z-10 font-mono">{formatCurrency(totalOutstanding)}</p>
        </div>
        
        {/* Customers */}
        <div 
          onClick={() => dispatch({ type: 'SET_TAB', payload: 'profiles' })}
          className="bg-purple-50 p-4 rounded-2xl border border-purple-100 cursor-pointer shadow-sm hover:shadow-md transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-purple-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center group-hover:bg-purple-200 transition-colors shadow-inner border border-purple-200">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] font-bold text-purple-600/80 uppercase tracking-widest mb-0.5 relative z-10">Total Customers</p>
          <p className="text-2xl sm:text-3xl font-bold text-purple-900 tracking-tight relative z-10 font-mono">{totalCustomers}</p>
        </div>

        {/* This Month */}
        <div 
          onClick={() => dispatch({ type: 'SET_TAB', payload: 'bills' })}
          className="bg-orange-50 p-4 rounded-2xl border border-orange-100 cursor-pointer shadow-sm hover:shadow-md transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-orange-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center group-hover:bg-orange-200 transition-colors shadow-inner border border-orange-200">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] font-bold text-orange-600/80 uppercase tracking-widest mb-0.5 relative z-10">Due This Month</p>
          <p className="text-2xl sm:text-3xl font-bold text-orange-900 tracking-tight relative z-10 font-mono">{billsDueThisMonth.length}</p>
        </div>

        {/* Overdue */}
        <div 
           onClick={() => dispatch({ type: 'SET_TAB', payload: 'bills' })}
           className="bg-red-50 p-4 rounded-2xl border border-red-100 cursor-pointer shadow-sm hover:shadow-md transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-red-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center group-hover:bg-red-200 transition-colors shadow-inner border border-red-200">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] font-bold text-red-600/80 uppercase tracking-widest mb-0.5 relative z-10">Overdue Bills</p>
          <p className="text-2xl sm:text-3xl font-bold text-red-900 tracking-tight relative z-10 font-mono">{overdueBills.length}</p>
        </div>
      </div>

      {showReminders && unpaidCustomers.length > 0 && (
        <div className="mt-8 animate-in slide-in-from-right-8 duration-500">
          <div className="flex items-center gap-2 mb-3 bg-red-50 text-red-700 py-1.5 px-3 rounded-lg border border-red-200 w-max shadow-sm">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <h2 className="text-sm font-bold tracking-wide uppercase">Reminders — Month Ending Soon</h2>
          </div>
          
          <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 hide-scrollbar snap-x snap-mandatory">
            {unpaidCustomers.map(customer => {
              const custBills = state.bills.filter(b => b.customerId === customer.id && b.paymentStatus !== 'paid');
              const totalDue = custBills.reduce((sum, b) => sum + b.outstandingBalance, 0);
              const nextDue = custBills.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate))[0]?.dueDate;
              
              const waText = `Hi ${customer.name}, reminder that ₹${totalDue} is due on ${nextDue}. Please arrange payment. Thank you!`;
              const waLink = getWhatsAppLink(customer.countryCode, customer.phone, waText);

              return (
                <div key={customer.id} className="min-w-[260px] max-w-[280px] bg-white border border-gray-200 rounded-2xl p-4 shadow-sm snap-start flex flex-col hover:border-primary/30 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="w-10 h-10 bg-gray-50 border border-gray-200 shadow-inner rounded-full flex items-center justify-center font-bold text-gray-700 text-lg">
                      {customer.name.charAt(0)}
                    </div>
                    <div className="bg-red-50 text-red-600 px-2.5 py-1 rounded text-xs font-bold border border-red-200 tracking-wider font-mono">
                      {formatCurrency(totalDue)}
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-0.5 truncate">{customer.name}</h3>
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-4">Due: {nextDue}</p>
                  
                  <a 
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full mt-auto bg-[#22C55E] hover:bg-[#16a34a] text-white py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" /> Send Reminder
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4 px-1 flex items-center gap-2">
           <span className="w-2 h-6 bg-gray-300 rounded-full inline-block"></span> Recent Activity
        </h2>
        {state.activityLog.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 border-dashed shadow-sm">
            <div className="bg-gray-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
               <FileText className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium text-sm">No recent activity found</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
            {state.activityLog.slice(0, 5).map((log, index) => (
              <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-gray-50 transition-colors group">
                <div className="mt-1 w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex flex-shrink-0 items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                  {getActivityIcon(log.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 break-words leading-snug">{log.message}</p>
                  <p className="text-[11px] text-gray-400 font-bold mt-1.5 tracking-wide uppercase">{formatRelativeTime(log.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <button 
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'add-profile' })}
        className="fixed bottom-[88px] right-4 lg:right-[calc(50%-280px+16px)] w-[60px] h-[60px] bg-primary text-white rounded-full shadow-[0_4px_14px_0_rgba(229,57,53,0.39)] flex items-center justify-center hover:bg-[#c62828] hover:shadow-[0_6px_20px_rgba(229,57,53,0.23)] active:scale-95 transition-all z-30 group"
      >
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
      </button>
    </div>
  );
};

export default Dashboard;
