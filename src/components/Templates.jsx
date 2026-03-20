import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Modal from './Modal';
import { Plus, Trash2, Edit2, ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';

const Templates = () => {
  const { state, dispatch, showToast } = useAppContext();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  
  // Editor state
  const [name, setName] = useState('');
  const [categories, setCategories] = useState([]);
  
  const handleOpenCreate = () => {
    setName('');
    setCategories([{ id: crypto.randomUUID(), name: '', amount: 0 }]);
    setEditingTemplate(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (template) => {
    setName(template.name);
    setCategories(template.categories.map(c => ({...c, id: crypto.randomUUID()})));
    setEditingTemplate(template);
    setIsEditorOpen(true);
  };

  const handleDelete = (id, tmplName) => {
    if (confirm(`Delete template '${tmplName}'?`)) {
      dispatch({ type: 'SET_TEMPLATES', payload: state.templates.filter(t => t.id !== id) });
      showToast('🗑 Template deleted');
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      showToast('⚠️ Please enter template name', 'warning');
      return;
    }
    
    // Filter out empty rows
    const validCategories = categories.filter(c => c.name.trim() !== '');
    if (validCategories.length === 0) {
      showToast('⚠️ Please add at least one category', 'warning');
      return;
    }

    const newTemplate = {
      id: editingTemplate ? editingTemplate.id : crypto.randomUUID(),
      name: name.trim(),
      categories: validCategories.map(({name, amount}) => ({name, amount: Number(amount)})),
      createdAt: editingTemplate ? editingTemplate.createdAt : new Date().toISOString()
    };

    let newTemplates;
    if (editingTemplate) {
      newTemplates = state.templates.map(t => t.id === editingTemplate.id ? newTemplate : t);
    } else {
      newTemplates = [newTemplate, ...state.templates];
    }

    dispatch({ type: 'SET_TEMPLATES', payload: newTemplates });
    showToast('✅ Template saved!');
    setIsEditorOpen(false);
  };

  const updateCategory = (id, field, value) => {
    setCategories(categories.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const addCategoryRow = () => {
    setCategories([...categories, { id: crypto.randomUUID(), name: '', amount: 0 }]);
  };

  const removeCategoryRow = (id) => {
    if (categories.length > 1) {
      setCategories(categories.filter(c => c.id !== id));
    }
  };

  return (
    <div className="pb-8 space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-3 mb-6 bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
        <button onClick={() => dispatch({ type: 'SET_TAB', payload: 'settings' })} className="p-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-800">Manage Templates</h1>
      </div>

      <button 
        onClick={handleOpenCreate}
        className="w-full py-3.5 bg-red-50 text-[#E53935] border-2 border-red-100 border-dashed rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-red-100 hover:border-red-200 transition-all shadow-sm"
      >
        <Plus className="w-5 h-5" /> Create New Template
      </button>

      {state.templates.length === 0 ? (
        <div className="text-center py-16 text-gray-500 bg-white rounded-2xl border border-gray-100 border-dashed">
          <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
             <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <p className="font-semibold text-gray-700 text-lg">No templates yet</p>
          <p className="text-sm text-gray-400 mt-1 max-w-[200px] mx-auto">Create standard packages to apply to bills quickly</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {state.templates.map((tmpl, idx) => {
            const total = tmpl.categories.reduce((sum, c) => sum + Number(c.amount || 0), 0);
            return (
              <div key={tmpl.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 50}ms` }}>
                <div>
                  <h3 className="font-[600] text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" /> {tmpl.name}
                  </h3>
                  <div className="text-xs text-gray-500 mt-2 flex items-center gap-2">
                    <span className="bg-gray-100 px-2.5 py-1 rounded-md font-medium">{tmpl.categories.length} items</span>
                    <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded-md font-bold tracking-tight">₹{total}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleOpenEdit(tmpl)} className="p-2.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(tmpl.id, tmpl.name)} className="p-2.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      <Modal isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} title={editingTemplate ? "Edit Template" : "New Template"}>
        <div className="space-y-5 pt-2">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">Template Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Standard Rent Package"
              className="w-full border border-gray-300 rounded-xl p-3 outline-none focus:ring-4 focus:ring-red-50 focus:border-primary font-medium transition-all shadow-inner bg-gray-50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">Categories (Line Items) <span className="text-red-500">*</span></label>
            <div className="space-y-2 border border-gray-200 rounded-2xl p-3 bg-gray-50 shadow-inner">
              <div className="grid grid-cols-[1fr_90px_40px] gap-2 mb-2 pb-2 border-b border-gray-200 text-xs font-bold text-gray-500 px-1 uppercase tracking-wider">
                <div>Item Name</div>
                <div className="text-right pr-2">Total (₹)</div>
                <div></div>
              </div>
              
              {categories.map((c, i) => (
                <div key={c.id} className="grid grid-cols-[1fr_90px_40px] gap-2 items-center bg-white p-2 rounded-xl border border-gray-200 shadow-sm relative group transition-all focus-within:ring-2 focus-within:ring-primary focus-within:border-primary">
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => updateCategory(c.id, 'name', e.target.value)}
                    placeholder="e.g. Rent"
                    className="w-full border-transparent bg-transparent rounded p-1 outline-none text-sm font-semibold text-gray-800 placeholder-gray-400"
                  />
                  <input
                    type="number"
                    value={c.amount === 0 ? '' : c.amount}
                    onChange={(e) => updateCategory(c.id, 'amount', e.target.value)}
                    className="w-full text-right bg-transparent border-transparent rounded p-1 outline-none text-sm font-bold text-gray-700 font-mono tracking-tight"
                    placeholder="0"
                  />
                  <button 
                    onClick={() => removeCategoryRow(c.id)}
                    className={`w-10 h-10 flex items-center justify-center rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors ${categories.length === 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                    disabled={categories.length === 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              <button 
                onClick={addCategoryRow}
                className="w-full py-3 mt-3 bg-white border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-primary hover:border-primary hover:bg-red-50 transition-all font-semibold text-sm flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Another Item
              </button>
            </div>
            
            <div className="flex justify-between items-center mt-4 px-3 py-3 bg-blue-50/50 rounded-xl border border-blue-100">
              <span className="text-sm font-semibold text-gray-600 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-500"/> Subtotal Preview:</span>
              <span className="text-xl font-bold text-gray-900 tracking-tight">₹{categories.reduce((s, c) => s + Number(c.amount||0), 0)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-5 border-t">
            <button 
              onClick={() => setIsEditorOpen(false)}
              className="w-1/3 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors border border-gray-200"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="w-2/3 py-3.5 bg-[#E53935] hover:bg-[#c62828] text-white rounded-xl font-[600] transition-colors shadow flex justify-center items-center gap-2"
            >
              <FileText className="w-5 h-5 opacity-80" /> Save Template
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Templates;
