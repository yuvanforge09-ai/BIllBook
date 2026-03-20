import React, { useEffect, useState } from 'react';
import { useAppContext } from './context/AppContext';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import Dashboard from './components/Dashboard';
import Profiles from './components/Profiles';
import AddEditProfile from './components/AddEditProfile';
import ProfileDetail from './components/ProfileDetail';
import Bills from './components/Bills';
import BillEditor from './components/BillEditor';
import Settings from './components/Settings';
import Templates from './components/Templates';
import { seedInitialData } from './utils/storage';
import { getLastDayOfMonth, getCustomDueDate } from './utils/dateUtils';

function App() {
  const { state, dispatch, showToast, logActivity } = useAppContext();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    seedInitialData();
    // Quick delay to ensure initial load populates context properly
    setTimeout(() => setIsReady(true), 50);
  }, []);

  useEffect(() => {
    if (!state.isLoaded || !isReady) return;

    // Overdue Detection
    const markOverdueBills = () => {
      const today = new Date();
      let updated = false;
      const newBills = state.bills.map(b => {
        const isPastDue = new Date(b.dueDate) < today;
        if (b.paymentStatus !== 'paid' && isPastDue && !b.isOverdue) {
          updated = true;
          return { ...b, isOverdue: true };
        } else if ((b.paymentStatus === 'paid' || !isPastDue) && b.isOverdue) {
          updated = true;
          return { ...b, isOverdue: false };
        }
        return b;
      });
      if (updated) {
        dispatch({ type: 'SET_BILLS', payload: newBills });
      }
    };
    markOverdueBills();

    // Auto Bill Generation
    const checkAndGenerateBills = () => {
      const today = new Date();
      const day = today.getDate();
      const monthYear = `${today.getMonth() + 1}-${today.getFullYear()}`;
      const lastRun = localStorage.getItem('lastAutoGenDate');
      
      // Run if today is 28th or later
      if (day >= 28 && lastRun !== monthYear) {
        const customers = state.customers;
        const bills = state.bills;
        let count = 0;
        let newBills = [...bills];
        
        customers.forEach(customer => {
          if (!customer.repeatEveryMonth) return;
          
          const alreadyExists = newBills.some(
            b => b.customerId === customer.id && b.monthYear === monthYear
          );
          if (alreadyExists) return;
          
          const custBills = newBills.filter(b => b.customerId === customer.id)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          
          const lastBill = custBills[0];
          if (!lastBill) return; // Need at least one bill to copy
          
          const dueDate = customer.useEndOfMonth
            ? getLastDayOfMonth(today)
            : getCustomDueDate(today, customer.customDueDay || 1);
          
          const outstanding = lastBill.paymentStatus === 'paid' ? 0 : lastBill.outstandingBalance;

          const newBill = {
            id: crypto.randomUUID(),
            customerId: customer.id,
            monthYear,
            dueDate,
            categories: lastBill.categories.map(c => ({
              ...c, id: crypto.randomUUID()
            })),
            subTotal: lastBill.subTotal,
            previousBalance: outstanding || 0,
            grandTotal: lastBill.subTotal + (outstanding || 0),
            paymentStatus: 'unpaid',
            amountPaid: 0,
            outstandingBalance: lastBill.subTotal + (outstanding || 0),
            isOverdue: false,
            notes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          newBills.push(newBill);
          count++;
        });
        
        if (count > 0) {
          dispatch({ type: 'SET_BILLS', payload: newBills });
          localStorage.setItem('lastAutoGenDate', monthYear);
          showToast(`✅ ${count} bill(s) auto-generated for this month`, 'success');
          logActivity('bill_created', `Auto-generated ${count} recurring bills`);
        }
      }
    };

    checkAndGenerateBills();
  }, [state.isLoaded, isReady]);

  if (!isReady || !state.isLoaded) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-red-50 border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Loading BillBook</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    const tab = state.activeTab;
    if (tab === 'dashboard') return <Dashboard />;
    if (tab === 'profiles') return <Profiles />;
    if (tab === 'add-profile') return <AddEditProfile />;
    if (tab.startsWith('edit-profile-')) return <AddEditProfile existingProfileId={tab.replace('edit-profile-', '')} />;
    if (tab.startsWith('profile-detail-')) return <ProfileDetail customerId={tab.replace('profile-detail-', '')} />;
    if (tab === 'bills') return <Bills />;
    if (tab.startsWith('edit-bill-') || tab.startsWith('new-bill-')) return <BillEditor activeTabParams={tab} />;
    if (tab === 'settings') return <Settings />;
    if (tab === 'templates') return <Templates />;
    
    return <Dashboard />;
  };

  return (
    <div className="min-h-[100dvh] bg-gray-50/30 font-sans text-gray-900 pb-[80px]">
      <main className="max-w-screen-xl mx-auto p-4 w-full relative">
        {renderContent()}
      </main>
      <BottomNav />
      {state.toasts.map(t => (
        <Toast key={t.id} type={t.type} message={t.message} />
      ))}
    </div>
  );
}

export default App;
