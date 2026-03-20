import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const Toast = ({ type, message }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Slight delay to trigger animation
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const getColors = () => {
    switch (type) {
      case 'success': return 'bg-[#22C55E] text-white';
      case 'error': return 'bg-[#EF4444] text-white';
      case 'warning': return 'bg-[#F59E0B] text-white';
      case 'info':
      default: return 'bg-[#3B82F6] text-white';
    }
  };

  const Icon = () => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-5 h-5 mr-2 flex-shrink-0" />;
      case 'error': return <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0" />;
      case 'info':
      default: return <Info className="w-5 h-5 mr-2 flex-shrink-0" />;
    }
  };

  return (
    <div className={`fixed top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-max px-4 py-3 rounded-lg shadow-lg flex items-center z-[9999] transition-all duration-300 ${visible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'} ${getColors()}`}>
      <Icon />
      <span className="font-medium text-sm">{message}</span>
    </div>
  );
};

export default Toast;
