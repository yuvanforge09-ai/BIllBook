export const getWhatsAppLink = (countryCode, phone, text) => {
  const cleanPhone = phone.replace(/\D/g, '');
  const code = (countryCode || '+91').replace(/\D/g, '');
  return `https://wa.me/${code}${cleanPhone}?text=${encodeURIComponent(text)}`;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
};
