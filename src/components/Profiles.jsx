import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Search, Plus, UserPlus, FileText } from 'lucide-react';
import { formatCurrency } from '../utils/whatsapp';

const Profiles = () => {
  const { state, dispatch } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name'); // name, balance, dueDate

  const getCustomerOutstanding = (customerId) => {
    return state.bills
      .filter(b => b.customerId === customerId && b.paymentStatus !== 'paid')
      .reduce((sum, b) => sum + b.outstandingBalance, 0);
  };

  const getCustomerIsOverdue = (customerId) => {
    return state.bills.some(b => b.customerId === customerId && b.isOverdue && b.paymentStatus !== 'paid');
  };

  const getNextDueDate = (customerId) => {
    const activeBills = state.bills.filter(b => b.customerId === customerId && b.paymentStatus !== 'paid');
    if (activeBills.length === 0) return null;
    return activeBills.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0].dueDate;
  };

  const filteredAndSortedCustomers = useMemo(() => {
    let result = state.customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.phone.includes(searchTerm)
    );

    result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'balance') return getCustomerOutstanding(b.id) - getCustomerOutstanding(a.id);
      if (sortBy === 'dueDate') {
        const dA = getNextDueDate(a.id) || '9999-12-31';
        const dB = getNextDueDate(b.id) || '9999-12-31';
        return new Date(dA) - new Date(dB);
      }
      return 0;
    });

    return result;
  }, [state.customers, state.bills, searchTerm, sortBy]);

  const getProfileInitial = (name) => name.charAt(0).toUpperCase();

  const getAvatarColor = (name) => {
    const colors = ['bg-red-100 text-red-700 border-red-200', 'bg-blue-100 text-blue-700 border-blue-200', 'bg-green-100 text-green-700 border-green-200', 'bg-yellow-100 text-yellow-700 border-yellow-200', 'bg-purple-100 text-purple-700 border-purple-200'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="pb-8 space-y-4 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-1">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1 group">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search name or phone"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-4 focus:ring-red-50 focus:border-primary text-sm font-medium shadow-sm transition-all"
          />
        </div>
        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-3 py-3 outline-none focus:ring-4 focus:ring-red-50 focus:border-primary text-sm font-semibold text-gray-700 appearance-none min-w-[105px] text-center shadow-sm transition-all custom-select"
        >
          <option value="name">A–Z</option>
          <option value="balance">Highest ₹</option>
          <option value="dueDate">Due Soon</option>
        </select>
      </div>

      {filteredAndSortedCustomers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200 mt-6 shadow-sm">
          <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
             <UserPlus className="w-8 h-8 text-primary" />
          </div>
          <p className="font-bold text-gray-800 text-lg">No customers found</p>
          <p className="text-sm text-gray-500 mt-1 font-medium">Tap the + button to add your first customer</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredAndSortedCustomers.map((customer, index) => {
            const outstanding = getCustomerOutstanding(customer.id);
            const isOverdue = getCustomerIsOverdue(customer.id);
            const statusBadge = outstanding > 0 
              ? (isOverdue ? <span className="bg-red-50 text-red-600 px-2.5 py-1 rounded-md text-[10px] uppercase font-bold border border-red-200 shadow-sm whitespace-nowrap">UNPAID OVERDUE</span> 
                           : <span className="bg-orange-50 text-orange-600 px-2.5 py-1 rounded-md text-[10px] uppercase font-bold border border-orange-200 shadow-sm whitespace-nowrap">PARTIAL</span>)
              : <span className="bg-green-50 text-green-600 px-2.5 py-1 rounded-md text-[10px] uppercase font-bold border border-green-200 shadow-sm whitespace-nowrap">PAID</span>;

            return (
               <div 
                key={customer.id} 
                className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-3.5 cursor-pointer hover:border-primary/40 hover:shadow-md transition-all relative overflow-hidden group animate-in slide-in-from-bottom-2 fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => dispatch({ type: 'SET_TAB', payload: `profile-detail-${customer.id}` })}
              >
                {/* Overdue stamp */}
                {isOverdue && outstanding > 0 && (
                  <div className="absolute -top-1 -right-4 bg-[#EF4444] text-white text-[8px] font-bold px-6 py-0.5 rotate-45 shadow-sm tracking-[0.2em] uppercase origin-top-right z-10 border-b border-red-600">
                    Overdue
                  </div>
                )}
                
                <div className={`w-12 h-12 rounded-full border flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-inner ${getAvatarColor(customer.name)}`}>
                  {customer.idProofImage ? (
                    <img src={customer.idProofImage} alt="" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    getProfileInitial(customer.name)
                  )}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <h3 className="font-bold text-gray-900 truncate pr-6 text-[15px]">{customer.name}</h3>
                  <p className="text-xs text-gray-500 font-medium truncate mt-0.5">{customer.countryCode} {customer.phone}</p>
                </div>
                <div className="text-right flex flex-col items-end pr-1 justify-center relative z-10">
                  <p className={`font-bold tracking-tight text-[15px] mb-1.5 ${outstanding > 0 ? (isOverdue ? 'text-red-600' : 'text-orange-600') : 'text-gray-900'}`}>
                    {formatCurrency(outstanding)}
                  </p>
                  <div>
                    {statusBadge}
                  </div>
                </div>
                
                {/* Visual arrow hint on hover */}
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-gray-50 to-transparent flex items-center justify-end pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Action Button */}
      <button 
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'add-profile' })}
        className="fixed bottom-[88px] right-4 lg:right-[calc(50%-280px+16px)] w-[60px] h-[60px] bg-primary text-white rounded-full shadow-[0_4px_14px_0_rgba(229,57,53,0.39)] flex items-center justify-center hover:bg-[#c62828] hover:shadow-[0_6px_20px_rgba(229,57,53,0.23)] active:scale-95 transition-all z-30 group"
      >
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
      </button>
    </div>
  );
};

/* Needed local ChevronRight since I used it */
import { ChevronRight } from 'lucide-react';

export default Profiles;
