import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { ArrowLeft, Camera, X } from 'lucide-react';

const AddEditProfile = ({ existingProfileId }) => {
  const { state, dispatch, showToast, logActivity } = useAppContext();
  const existingProfile = existingProfileId ? state.customers.find(c => c.id === existingProfileId) : null;
  
  const [formData, setFormData] = useState(existingProfile || {
    name: '',
    phone: '',
    countryCode: state.settings.defaultCountryCode || '+91',
    idProofImage: null,
    notes: '',
    useEndOfMonth: state.settings.defaultDueDateRule !== 'custom',
    customDueDay: state.settings.customDueDay || 1,
    repeatEveryMonth: true
  });
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    // Clear error
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, idProofImage: reader.result });
      };
      reader.readAsDataURL(file);
    } else {
      showToast('⚠️ Please upload JPG or PNG only', 'error');
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    const phoneClean = formData.phone.replace(/\D/g, '');
    if (phoneClean.length !== 10 && formData.countryCode === '+91') {
      newErrors.phone = "Indian phone numbers must be 10 digits";
    } else if (phoneClean.length < 5) {
      newErrors.phone = "Phone number is too short";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      showToast('⚠️ Please fix errors before saving', 'error');
      return;
    }

    const customer = {
      ...formData,
      id: existingProfile ? existingProfile.id : crypto.randomUUID(),
      customDueDay: formData.useEndOfMonth ? null : Number(formData.customDueDay),
      createdAt: existingProfile ? existingProfile.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let newCustomers;
    if (existingProfile) {
      newCustomers = state.customers.map(c => c.id === customer.id ? customer : c);
      logActivity('profile_added', `Profile updated: ${customer.name}`);
    } else {
      newCustomers = [customer, ...state.customers];
      logActivity('profile_added', `New profile added: ${customer.name}`);
    }

    dispatch({ type: 'SET_CUSTOMERS', payload: newCustomers });
    showToast(`✅ Profile ${existingProfile ? 'updated' : 'saved'} successfully`);
    dispatch({ type: 'SET_TAB', payload: existingProfile ? `profile-detail-${customer.id}` : 'profiles' });
  };

  return (
    <div className="pb-8 space-y-4 animate-in slide-in-from-right-4 duration-300 bg-white min-h-screen top-0 left-0 right-0 z-[45] p-4 absolute border-b max-w-screen-xl mx-auto">
      <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
        <button 
          onClick={() => dispatch({ type: 'SET_TAB', payload: existingProfile ? `profile-detail-${existingProfileId}` : 'profiles' })}
          className="p-2 -ml-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-800">{existingProfile ? 'Edit Profile' : 'New Customer'}</h1>
      </div>

      <div className="space-y-5 pt-2 max-w-lg mx-auto">
        {/* Basic Info */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">Customer Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Rahul Sharma"
            className={`w-full border rounded-xl p-3 outline-none focus:ring-4 transition-all bg-gray-50 focus:bg-white font-medium shadow-inner ${errors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-50' : 'border-gray-200 focus:border-primary focus:ring-red-50'}`}
          />
          {errors.name && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">Phone Number <span className="text-red-500">*</span></label>
          <div className="flex gap-2 relative shadow-inner rounded-xl overflow-hidden bg-white">
            <input
              type="text"
              name="countryCode"
              value={formData.countryCode}
              onChange={handleChange}
              className="w-[80px] border border-gray-200 bg-gray-50 rounded-xl p-3 outline-none text-center font-bold text-gray-700 focus:border-primary focus:bg-white transition-colors z-10"
            />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className={`flex-1 border rounded-xl p-3 pl-4 outline-none focus:ring-4 transition-all bg-gray-50 focus:bg-white font-medium text-lg tracking-wide ${errors.phone ? 'border-red-400 focus:border-red-500 focus:ring-red-50 z-20' : 'border-gray-200 focus:border-primary focus:ring-red-50 z-20 -ml-3 rounded-l-none pl-5'}`}
            />
          </div>
          {errors.phone && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.phone}</p>}
        </div>

        {/* ID Proof */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">📷 ID Proof Photo <span className="text-gray-400 font-normal">— Optional</span></label>
          <input 
            type="file" 
            accept="image/jpeg,image/png" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleImageUpload}
          />
          {formData.idProofImage ? (
            <div className="relative inline-block border border-gray-200 rounded-xl p-1.5 bg-gray-50 shadow-inner">
              <img src={formData.idProofImage} alt="ID Preview" className="w-24 h-24 object-cover rounded-lg border border-gray-200" />
              <button 
                onClick={() => setFormData({...formData, idProofImage: null})}
                className="absolute -top-2.5 -right-2.5 bg-white text-gray-500 hover:text-red-500 rounded-full w-7 h-7 flex items-center justify-center shadow-md border border-gray-200 hover:border-red-200 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto h-24 sm:w-[140px] border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-primary hover:border-red-200 hover:bg-red-50 transition-all gap-1.5 font-medium bg-gray-50 shadow-inner"
            >
              <Camera className="w-7 h-7" />
              <span className="text-xs font-semibold">Upload ID</span>
            </button>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">Internal Notes <span className="text-gray-400 font-normal">— Optional</span></label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            maxLength={200}
            rows={3}
            placeholder="e.g. Prefers cash, disputed last bill"
            className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-4 focus:ring-red-50 focus:border-primary transition-all bg-gray-50 focus:bg-white resize-none shadow-inner text-sm"
          />
          <div className="text-right text-xs text-gray-400 font-medium px-1 mt-1">
            {formData.notes.length}/200
          </div>
        </div>

        {/* Advanced Billing Settings */}
        <div className="border border-gray-200 rounded-2xl p-4 bg-gray-50 shadow-inner space-y-4">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2 border-b border-gray-200 pb-2.5">
            ⚙️ Billing Preferences
          </h3>
          
          <div>
            <label className="flex items-center justify-between cursor-pointer group">
              <div>
                <span className="font-semibold text-gray-800 block text-sm">Bill due at end of month</span>
                <span className="text-[11px] text-gray-500 mt-0.5 block max-w-[200px]">Automatically sets due date to last day of every month</span>
              </div>
              <div className="relative">
                <input 
                  type="checkbox" 
                  name="useEndOfMonth"
                  checked={formData.useEndOfMonth}
                  onChange={handleChange}
                  className="sr-only peer" 
                />
                <div className="w-12 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary transition-colors border border-gray-300 shadow-inner"></div>
              </div>
            </label>
            
            {!formData.useEndOfMonth && (
              <div className="mt-4 flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-sm animate-in fade-in slide-in-from-top-2">
                <label className="text-sm font-semibold text-gray-700">Due on day</label>
                <input
                  type="number"
                  name="customDueDay"
                  min="1"
                  max="28"
                  value={formData.customDueDay}
                  onChange={handleChange}
                  className="w-16 border border-gray-300 bg-gray-50 rounded-lg p-2 text-center font-bold text-primary outline-none focus:ring-4 focus:ring-red-50 focus:border-primary transition-all"
                />
                <label className="text-sm font-semibold text-gray-700">every month</label>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-gray-200/80">
            <label className="flex items-center justify-between cursor-pointer group">
              <div>
                <span className="font-semibold text-gray-800 flex items-center gap-1 text-sm">
                  Repeat Every Month
                </span>
                <span className="text-[11px] text-gray-500 block max-w-[200px] mt-0.5 leading-tight">
                  Auto-creates a new bill each month using last bill's categories
                </span>
              </div>
              <div className="relative">
                <input 
                  type="checkbox" 
                  name="repeatEveryMonth"
                  checked={formData.repeatEveryMonth}
                  onChange={handleChange}
                  className="sr-only peer" 
                />
                <div className="w-12 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary transition-colors border border-gray-300 shadow-inner"></div>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-8 pb-4 max-w-lg mx-auto">
        <button 
          onClick={() => dispatch({ type: 'SET_TAB', payload: existingProfile ? `profile-detail-${existingProfileId}` : 'profiles' })}
          className="w-1/3 py-3.5 bg-white hover:bg-gray-50 text-gray-800 rounded-xl font-bold transition-colors border border-gray-300 shadow-sm"
        >
          Cancel
        </button>
        <button 
          onClick={handleSave}
          className="w-2/3 py-3.5 bg-primary hover:bg-[#c62828] text-white rounded-xl font-bold transition-all shadow-md active:scale-[0.98]"
        >
          {existingProfile ? 'Save Changes' : 'Create Profile'}
        </button>
      </div>
    </div>
  );
};

export default AddEditProfile;
