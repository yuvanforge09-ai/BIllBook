import React from 'react';
import { formatMonthYear } from '../utils/dateUtils';

const HiddenBillTemplate = ({ id, bill, customer, settings }) => {
  if (!bill || !customer) return null;
  return (
    <div id={id} className="fixed top-[100vh] left-[0] bg-white p-8 w-[800px] text-black border-2 border-gray-200 pointer-events-none pb-[120px] z-[-100]">
      <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-gray-200">
        <div>
          <h1 className="text-4xl font-bold text-[#E53935] tracking-tight">{settings.businessName || 'INVOICE'}</h1>
          <p className="text-gray-500 font-medium mt-2">Bill No. #{bill.id.substring(0, 8).toUpperCase()}</p>
        </div>
        <div className="text-right bg-gray-50 p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-1">Billing Month</p>
          <p className="font-bold text-xl">{formatMonthYear(bill.monthYear)}</p>
          <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-1">Due Date</p>
              <p className="font-bold text-red-600">{bill.dueDate}</p>
          </div>
        </div>
      </div>
      
      <div className="mb-8 flex justify-between items-end">
        <div>
          <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-2">Billed To:</p>
          <p className="font-bold text-2xl mb-1">{customer.name}</p>
          <p className="font-medium text-lg text-gray-600">{customer.countryCode} {customer.phone}</p>
        </div>
        <div>
          {bill.paymentStatus === 'paid' && (
            <div className="border-4 border-green-500 text-green-500 font-bold text-3xl uppercase tracking-widest px-4 py-2 rotate-[-15deg] opacity-60">PAID</div>
          )}
        </div>
      </div>
      
      <table className="w-full text-left mb-8 border-collapse">
        <thead>
          <tr className="bg-gray-100 text-gray-600 text-sm font-bold uppercase tracking-wider">
            <th className="p-4 border-b-2 border-gray-300">Description</th>
            <th className="p-4 border-b-2 border-gray-300 text-right">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {bill.categories.map((c, i) => (
            <tr key={c.id || i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="p-4 border-b border-gray-200 font-medium text-lg">{c.name}</td>
              <td className="p-4 border-b border-gray-200 text-right font-bold text-lg">₹{c.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {bill.notes && (
        <div className="mb-8 bg-gray-50 p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500 font-bold mb-1">Notes:</p>
          <p className="text-gray-800 font-medium">{bill.notes}</p>
        </div>
      )}

      <div className="flex justify-end bg-gray-50 p-6 rounded-2xl border border-gray-200 w-[400px] ml-auto">
        <div className="w-full">
          <div className="flex justify-between py-2">
            <span className="text-gray-600 font-medium text-lg">Subtotal:</span>
            <span className="font-bold text-xl">₹{bill.subTotal}</span>
          </div>
          {bill.previousBalance > 0 && (
              <div className="flex justify-between py-2">
                <span className="text-gray-600 font-medium text-lg">Previous Arrears:</span>
                <span className="font-bold text-xl text-yellow-600">+₹{bill.previousBalance}</span>
              </div>
          )}
          <div className="flex justify-between py-4 border-t-2 border-gray-300 mt-2">
            <span className="font-bold text-2xl uppercase tracking-wider">Grand Total:</span>
            <span className="font-bold text-3xl text-gray-900">₹{bill.grandTotal}</span>
          </div>
          <div className="flex justify-between py-2 mt-4">
            <span className="text-gray-600 font-medium text-lg">Amount Paid:</span>
            <span className="font-bold text-xl text-green-600">-₹{bill.amountPaid}</span>
          </div>
          <div className={`flex justify-between py-4 border-t-2 border-gray-300 mt-2 -mx-6 px-6 -mb-6 rounded-b-2xl ${bill.outstandingBalance > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
            <span className="font-bold text-xl uppercase">Amount Due:</span>
            <span className="font-bold text-3xl">₹{bill.outstandingBalance}</span>
          </div>
        </div>
      </div>
      <div className="mt-16 text-center text-gray-400 font-medium">
          Generated automatically using BillBook 
      </div>
    </div>
  );
};

export default HiddenBillTemplate;
