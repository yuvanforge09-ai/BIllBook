import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Search, FileText, Bell } from 'lucide-react';
import BillCard from './BillCard';

const Bills = () => {
  const { state } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // all, unpaid, partial, overdue, paid

  // Get current day logic for Reminder Banner
  const today = new Date();
  const currentDay = today.getDate();
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysRemaining = lastDayOfMonth - currentDay;
  const showReminders = daysRemaining <= 2; // last 3 days of month (e.g. 29, 30, 31)

  // Filter bills
  const filteredBills = useMemo(() => {
    let result = state.bills;

    // Filter by type
    if (filterMode === 'paid') {
      result = result.filter(b => b.paymentStatus === 'paid');
    } else if (filterMode === 'partial') {
      result = result.filter(b => b.paymentStatus === 'partial');
    } else if (filterMode === 'unpaid') {
      result = result.filter(b => b.paymentStatus === 'unpaid');
    } else if (filterMode === 'overdue') {
      result = result.filter(b => b.outstandingBalance > 0 && b.isOverdue);
    }

    // Filter by search (customer name or month format)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(b => {
        const customer = state.customers.find(c => c.id === b.customerId);
        const nameMatch = customer && customer.name.toLowerCase().includes(term);
        const monthMatch = b.monthYear.includes(term);
        return nameMatch || monthMatch;
      });
    }

    // Sort newest first
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [state.bills, state.customers, filterMode, searchTerm]);

  return (
    <div className="pb-8 space-y-4 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Bills</h1>
      </div>

      {showReminders && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 mb-4 shadow-sm animate-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3 text-red-700 font-bold mb-2">
            <Bell className="w-6 h-6 animate-pulse" />
            <span className="text-lg tracking-tight">Month ending in {daysRemaining} days</span>
          </div>
          <p className="text-sm font-medium text-red-800">Review unpaid bills and send reminders to customers.</p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {[
          { id: 'all', label: 'All Bills' },
          { id: 'unpaid', label: 'Unpaid' },
          { id: 'partial', label: 'Partial' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'paid', label: 'Paid' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterMode(tab.id)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-bold transition-all border shadow-sm ${
              filterMode === tab.id 
                ? 'bg-primary text-white border-primary shadow-red-200' 
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative group mt-2">
        <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors z-10" />
        <input
          type="text"
          placeholder="Search customer name or month..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-4 focus:ring-red-50 focus:border-primary text-sm font-medium shadow-sm transition-all"
        />
      </div>

      <div className="mt-4">
        {filteredBills.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200 mt-6 shadow-sm">
            <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-5 border border-gray-100">
               <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <p className="font-bold text-gray-800 text-xl tracking-tight">No bills found</p>
            <p className="text-sm text-gray-500 mt-2 font-medium">
              {searchTerm || filterMode !== 'all' 
                ? "Try changing your search or filters." 
                : "Go to Profiles to create your first bill."}
            </p>
          </div>
        ) : (
          <div className="grid gap-[14px]">
            {filteredBills.map((bill, index) => (
              <div 
                key={bill.id} 
                className="animate-in slide-in-from-bottom-2 fade-in"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <BillCard bill={bill} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bills;
