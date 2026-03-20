export const getStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from storage:`, error);
    return defaultValue;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error);
  }
};

export const clearStorage = () => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};

export const seedInitialData = () => {
  if (!localStorage.getItem('customers') || JSON.parse(localStorage.getItem('customers')).length === 0) {
    const customers = [
      {
        id: crypto.randomUUID(),
        name: "Priya Verma",
        phone: "9876543210",
        countryCode: "+91",
        idProofImage: null,
        notes: "Prefers UPI payment",
        useEndOfMonth: true,
        customDueDay: null,
        repeatEveryMonth: true,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: "Amit Gupta",
        phone: "8765432109",
        countryCode: "+91",
        idProofImage: null,
        notes: "Cash only",
        useEndOfMonth: true,
        customDueDay: null,
        repeatEveryMonth: false,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: "Sunita Patel",
        phone: "7654321098",
        countryCode: "+91",
        idProofImage: null,
        notes: "",
        useEndOfMonth: true,
        customDueDay: null,
        repeatEveryMonth: true,
        createdAt: new Date().toISOString()
      }
    ];
    setStorage('customers', customers);

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    
    const bills = [
      {
        id: crypto.randomUUID(),
        customerId: customers[0].id,
        monthYear: `${prevMonth}-${prevYear}`,
        dueDate: new Date(prevYear, prevMonth, 0).toISOString().split('T')[0],
        categories: [{ id: crypto.randomUUID(), name: "Rent", amount: 8000 }],
        subTotal: 8000,
        previousBalance: 0,
        grandTotal: 8000,
        paymentStatus: "paid",
        amountPaid: 8000,
        outstandingBalance: 0,
        isOverdue: false,
        notes: "Paid on time",
        createdAt: new Date(prevYear, prevMonth - 1, 1).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        customerId: customers[1].id,
        monthYear: `${currentMonth}-${currentYear}`,
        dueDate: new Date(currentYear, currentMonth - 1, 15).toISOString().split('T')[0], // Past due
        categories: [{ id: crypto.randomUUID(), name: "Services", amount: 9000 }],
        subTotal: 9000,
        previousBalance: 0,
        grandTotal: 9000,
        paymentStatus: "partial",
        amountPaid: 5000,
        outstandingBalance: 4000,
        isOverdue: true,
        notes: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        customerId: customers[1].id,
        monthYear: `${currentMonth === 12 ? 1 : currentMonth + 1}-${currentMonth === 12 ? currentYear + 1 : currentYear}`,
        dueDate: new Date(currentMonth === 12 ? currentYear + 1 : currentYear, currentMonth === 12 ? 0 : currentMonth, 15).toISOString().split('T')[0],
        categories: [{ id: crypto.randomUUID(), name: "Services", amount: 5000 }],
        subTotal: 5000,
        previousBalance: 4000,
        grandTotal: 9000,
        paymentStatus: "unpaid",
        amountPaid: 0,
        outstandingBalance: 9000,
        isOverdue: false,
        notes: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    setStorage('bills', bills);

    const settings = {
      businessName: "My Business",
      currencySymbol: "₹",
      defaultCountryCode: "+91",
      defaultDueDateRule: "endOfMonth",
      customDueDay: null
    };
    setStorage('settings', settings);
  }
};
