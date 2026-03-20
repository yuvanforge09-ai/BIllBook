import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { clearStorage } from '../utils/storage';
import Modal from './Modal';
import { Trash2, Download, ChevronRight, AlertTriangle } from 'lucide-react';

const Settings = () => {
  const { state, dispatch, showToast } = useAppContext();
  const [formData, setFormData] = useState(state.settings);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    // For defaultDueDay, ensure it's a number
    const processedValue = name === 'customDueDay' ? parseInt(value) : value;
    
    const newSettings = { ...formData, [name]: processedValue };
    setFormData(newSettings);
    dispatch({ type: 'SET_SETTINGS', payload: newSettings });
    showToast('Settings saved automatically', 'success');
  };

  const handleExportData = () => {
    const data = {
      customers: state.customers,
      bills: state.bills,
      templates: state.templates,
      settings: state.settings,
      activityLog: state.activityLog,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'billbook_backup.json';
    a.click();
    showToast('✅ Data exported', 'success');
  };

  const handleClearData = () => {
    if (clearConfirmText === 'DELETE') {
      clearStorage();
      window.location.reload();
    }
  };

  return (
    <div className="pb-8 space-y-6">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b bg-gray-50/50">
          <h2 className="font-semibold text-gray-800">Business Info</h2>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
            <input
              type="text"
              name="businessName"
              value={formData.businessName || ''}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-medium"
              placeholder="e.g. Sharma Enterprise"
            />
            <p className="text-xs text-gray-500 mt-1.5">This will appear at the top of your PDF exports.</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b bg-gray-50/50">
          <h2 className="font-semibold text-gray-800">Defaults</h2>
        </div>
        <div className="p-4 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Default Country Code</label>
            <input
              type="text"
              name="defaultCountryCode"
              value={formData.defaultCountryCode || '+91'}
              onChange={handleChange}
              className="w-32 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-medium text-gray-800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 block">Default Due Date Rule</label>
            <div className="space-y-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center w-5 h-5">
                  <input
                    type="radio"
                    name="defaultDueDateRule"
                    value="endOfMonth"
                    checked={formData.defaultDueDateRule !== 'custom'}
                    onChange={(e) => handleChange({ target: { name: 'defaultDueDateRule', value: 'endOfMonth' }})}
                    className="opacity-0 absolute inset-0 cursor-pointer peer"
                  />
                  <div className="w-5 h-5 border-2 border-gray-300 rounded-full peer-checked:border-primary peer-checked:bg-white transition-all"></div>
                  <div className="w-2.5 h-2.5 bg-primary rounded-full absolute opacity-0 peer-checked:opacity-100 scale-0 peer-checked:scale-100 transition-all"></div>
                </div>
                <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">End of Month</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center w-5 h-5">
                  <input
                    type="radio"
                    name="defaultDueDateRule"
                    value="custom"
                    checked={formData.defaultDueDateRule === 'custom'}
                    onChange={(e) => handleChange({ target: { name: 'defaultDueDateRule', value: 'custom' }})}
                    className="opacity-0 absolute inset-0 cursor-pointer peer"
                  />
                  <div className="w-5 h-5 border-2 border-gray-300 rounded-full peer-checked:border-primary peer-checked:bg-white transition-all"></div>
                  <div className="w-2.5 h-2.5 bg-primary rounded-full absolute opacity-0 peer-checked:opacity-100 scale-0 peer-checked:scale-100 transition-all"></div>
                </div>
                <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">Custom Day of Month</span>
              </label>
            </div>
            {formData.defaultDueDateRule === 'custom' && (
              <div className="mt-3 pl-[32px] animate-in fade-in slide-in-from-top-2">
                <input
                  type="number"
                  name="customDueDay"
                  min="1"
                  max="28"
                  value={formData.customDueDay || ''}
                  onChange={handleChange}
                  placeholder="Day (1-28)"
                  className="w-32 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-medium shadow-inner"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <button 
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'templates' })}
        className="w-full bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between hover:bg-gray-50 hover:border-gray-300 transition-all group"
      >
        <div className="flex flex-col text-left">
          <span className="font-semibold text-gray-800 group-hover:text-primary transition-colors">Manage Templates</span>
          <span className="text-xs text-gray-500">Edit saved category groupings</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-red-50 transition-colors">
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-primary transition-colors" />
        </div>
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b bg-gray-50/50">
          <h2 className="font-semibold text-gray-800">Data Management</h2>
        </div>
        <div className="p-4 space-y-3">
          <button 
            onClick={handleExportData}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors border border-gray-200"
          >
            <Download className="w-5 h-5" /> 📤 Export All Data
          </button>
          
          <button 
            onClick={() => setIsClearModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 hover:bg-red-100 text-[#E53935] rounded-xl font-medium transition-colors border border-red-200 mb-1"
          >
            <Trash2 className="w-5 h-5" /> 🗑 Clear All Data
          </button>
        </div>
      </div>
      
      <div className="text-center py-6 text-gray-400 text-xs">
        <p className="font-[600] text-gray-500 text-sm">BillBook v1.0.0</p>
        <p className="mt-1">Built with React + Vite · Deployed on Vercel</p>
      </div>

      <Modal isOpen={isClearModalOpen} onClose={() => setIsClearModalOpen(false)} title="Clear All Data">
        <div className="space-y-4 pt-2">
          <div className="bg-red-50 text-red-800 p-4 rounded-xl text-sm border border-red-200 flex gap-3 shadow-inner">
            <AlertTriangle className="w-6 h-6 flex-shrink-0 text-red-500 mt-0.5" />
            <p><strong>Warning:</strong> This will permanently delete all customers, bills, and templates from this device. This action cannot be undone.</p>
          </div>
          
          <div className="pt-2">
            <label className="block text-sm font-medium text-gray-700 text-center mb-2">
               Type <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border font-bold text-gray-800 tracking-wider">DELETE</span> to confirm
            </label>
            <input
              type="text"
              value={clearConfirmText}
              onChange={(e) => setClearConfirmText(e.target.value)}
              className="w-full border-2 border-gray-300 rounded-xl p-3 outline-none focus:ring-4 focus:ring-red-100 focus:border-red-500 transition-all text-center font-mono uppercase tracking-[0.2em] font-bold text-lg text-gray-800"
              placeholder="_ _ _ _ _ _"
              autoComplete="off"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t mt-6">
            <button 
              onClick={() => setIsClearModalOpen(false)}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleClearData}
              disabled={clearConfirmText !== 'DELETE'}
              className="flex-1 py-3 bg-[#E53935] disabled:bg-red-300 hover:bg-red-700 text-white rounded-xl font-medium transition-colors shadow-sm disabled:cursor-not-allowed"
            >
              Confirm Clear
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
