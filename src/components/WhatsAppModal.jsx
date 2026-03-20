import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { getWhatsAppLink, formatCurrency } from '../utils/whatsapp';

const WhatsAppModal = ({ isOpen, onClose, customer, bill, elementIdToCapture }) => {
  const [imgData, setImgData] = useState(null);
  
  useEffect(() => {
    if (isOpen && elementIdToCapture) {
      setTimeout(() => {
        import('html2canvas').then(({ default: html2canvas }) => {
          const el = document.getElementById(elementIdToCapture);
          if (el) {
            html2canvas(el, { scale: 2 }).then(canvas => {
              setImgData(canvas.toDataURL('image/png'));
            }).catch(err => console.error("html2canvas error", err));
          }
        });
      }, 500); // Wait for potential re-rendering of the bill preview
    } else {
      setImgData(null);
    }
  }, [isOpen, elementIdToCapture]);

  if (!isOpen || !customer || !bill) return null;

  const defaultMessage = `Dear ${customer.name},\nYour bill for ${bill.monthYear} is ready.\nTotal Bill: ${formatCurrency(bill.grandTotal)}\nAmount Due: ${formatCurrency(bill.outstandingBalance)}\nDue Date: ${bill.dueDate}\nKindly pay at the earliest. Thank you! 🙏`;
  
  const handleOpenWhatsApp = () => {
    window.open(getWhatsAppLink(customer.countryCode, customer.phone, defaultMessage), '_blank');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send Reminder">
      <div className="space-y-4">
        {imgData ? (
          <div className="border rounded-md overflow-hidden bg-gray-50 flex justify-center p-2 max-h-[300px] overflow-y-auto">
            <img src={imgData} alt="Bill Preview" className="max-w-full h-auto shadow-sm border" />
          </div>
        ) : (
          <div className="h-32 bg-gray-100 animate-pulse rounded-md flex items-center justify-center">
            <span className="text-gray-500 text-sm">Generating preview...</span>
          </div>
        )}
        
        <div className="bg-blue-50 p-3 rounded-md text-sm text-blue-900 font-medium whitespace-pre-wrap">
          {defaultMessage}
        </div>

        <p className="text-xs text-gray-500 font-medium">
          Note: <br/>
          1. Download the bill image above<br/>
          2. Click Open WhatsApp<br/>
          3. Attach the downloaded image before sending
        </p>

        <div className="flex flex-col gap-2 pt-2">
          {imgData && (
            <a 
              href={imgData} 
              download={`${customer.name.replace(/\s+/g, '_')}_${bill.monthYear}.png`}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium text-center flex items-center justify-center gap-2 transition-colors"
            >
              ⬇️ Download Bill Image
            </a>
          )}
          <button 
            onClick={handleOpenWhatsApp}
            className="w-full py-2.5 bg-[#22C55E] hover:bg-[#16a34a] text-white rounded-lg font-medium shadow-sm flex items-center justify-center gap-2 transition-colors"
          >
            📲 Open WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default WhatsAppModal;
