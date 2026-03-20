import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatMonthYear } from './dateUtils';

export const exportBillToPDF = async (elementId, bill, customer, settings) => {
  const element = document.getElementById(elementId);
  if (!element) return false;

  try {
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    // Add Business Header
    pdf.setFontSize(22);
    pdf.text(settings.businessName || "Invoice", 10, 20);
    
    pdf.setFontSize(12);
    pdf.text(`Bill To: ${customer.name}`, 10, 30);
    pdf.text(`Phone: ${customer.countryCode} ${customer.phone}`, 10, 36);
    pdf.text(`Month: ${formatMonthYear(bill.monthYear)}`, 10, 42);
    pdf.text(`Due Date: ${bill.dueDate}`, 10, 48);

    // Embed the captured canvas image below the header text
    pdf.addImage(imgData, 'PNG', 10, 55, pdfWidth - 20, pdfHeight - 40);
    
    const fileName = `${customer.name.replace(/\s+/g, '_')}_${bill.monthYear}.pdf`;
    pdf.save(fileName);
    return true;
  } catch (error) {
    console.error("Error generating PDF:", error);
    return false;
  }
};
