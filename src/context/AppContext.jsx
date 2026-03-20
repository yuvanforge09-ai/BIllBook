import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { getStorage, setStorage } from '../utils/storage';

const AppContext = createContext();

const initialState = {
  activeTab: 'dashboard',
  toasts: [],
  customers: [],
  bills: [],
  templates: [],
  settings: {},
  activityLog: [],
  isLoaded: false
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };
    case 'LOAD_DATA':
      return { ...state, ...action.payload, isLoaded: true };
    case 'SET_CUSTOMERS':
      setStorage('customers', action.payload);
      return { ...state, customers: action.payload };
    case 'SET_BILLS':
      setStorage('bills', action.payload);
      return { ...state, bills: action.payload };
    case 'SET_TEMPLATES':
      setStorage('bill_templates', action.payload);
      return { ...state, templates: action.payload };
    case 'SET_SETTINGS':
      setStorage('settings', action.payload);
      return { ...state, settings: action.payload };
    case 'ADD_ACTIVITY':
      const newLog = [action.payload, ...state.activityLog].slice(0, 50);
      setStorage('activity_log', newLog);
      return { ...state, activityLog: newLog };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const loadData = () => {
      dispatch({
        type: 'LOAD_DATA',
        payload: {
          customers: getStorage('customers', []),
          bills: getStorage('bills', []),
          templates: getStorage('bill_templates', []),
          settings: getStorage('settings', { 
            businessName: "My Business",
            currencySymbol: "₹",
            defaultCountryCode: "+91",
            defaultDueDateRule: "endOfMonth",
            customDueDay: null
          }),
          activityLog: getStorage('activity_log', [])
        }
      });
    };
    loadData();
  }, []);

  const showToast = (message, type = 'success') => {
    const id = crypto.randomUUID();
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    }, 3000);
  };

  const logActivity = (type, message) => {
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: {
        id: crypto.randomUUID(),
        type,
        message,
        timestamp: new Date().toISOString()
      }
    });
  };

  return (
    <AppContext.Provider value={{ state, dispatch, showToast, logActivity }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
