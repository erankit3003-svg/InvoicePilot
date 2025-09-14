import jsPDF from 'jspdf';
import { type Invoice } from '@shared/schema';

export function generateInvoicePDF(invoice: Invoice) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(41, 128, 185); // Primary color
  doc.text('BillSys', 20, 25);
  
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('INVOICE', 150, 25);
  
  // Invoice details
  doc.setFontSize(10);
  doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 20, 45);
  doc.text(`Date: ${new Date(invoice.createdAt || '').toLocaleDateString()}`, 20, 55);
  doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 65);
  
  // Customer details
  doc.setFontSize(12);
  doc.text('Bill To:', 20, 85);
  doc.setFontSize(10);
  doc.text(invoice.customerName, 20, 95);
  doc.text(invoice.customerEmail, 20, 105);
  
  // Status
  doc.setFontSize(10);
  const statusColor = getStatusColor(invoice.status);
  doc.setTextColor(statusColor.r, statusColor.g, statusColor.b);
  doc.text(`Status: ${invoice.status.toUpperCase()}`, 150, 45);
  doc.setTextColor(0, 0, 0);
  
  // Items table
  const startY = 125;
  let currentY = startY;
  
  // Table headers
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Item', 20, currentY);
  doc.text('Qty', 100, currentY);
  doc.text('Price', 125, currentY);
  doc.text('Total', 160, currentY);
  
  // Table line
  doc.line(20, currentY + 5, 190, currentY + 5);
  currentY += 15;
  
  // Items
  doc.setFont('helvetica', 'normal');
  const items = invoice.items as any[];
  items.forEach((item) => {
    doc.text(item.name, 20, currentY);
    doc.text(item.quantity.toString(), 100, currentY);
    doc.text(`$${item.price}`, 125, currentY);
    doc.text(`$${item.total}`, 160, currentY);
    currentY += 10;
  });
  
  // Totals
  currentY += 10;
  doc.line(120, currentY - 5, 190, currentY - 5);
  
  doc.text('Subtotal:', 120, currentY);
  doc.text(`$${invoice.subtotal}`, 160, currentY);
  currentY += 10;
  
  if (parseFloat(invoice.discount || "0") > 0) {
    doc.text('Discount:', 120, currentY);
    doc.text(`-$${invoice.discount}`, 160, currentY);
    currentY += 10;
  }
  
  doc.text('Tax:', 120, currentY);
  doc.text(`$${invoice.tax}`, 160, currentY);
  currentY += 10;
  
  doc.setFont('helvetica', 'bold');
  doc.text('Total:', 120, currentY);
  doc.text(`$${invoice.total}`, 160, currentY);
  
  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Thank you for your business!', 20, 280);
  
  // Download
  doc.save(`invoice-${invoice.invoiceNumber}.pdf`);
}

function getStatusColor(status: string) {
  switch (status) {
    case 'paid':
      return { r: 34, g: 197, b: 94 };
    case 'pending':
      return { r: 251, g: 146, b: 60 };
    case 'sent':
      return { r: 59, g: 130, b: 246 };
    case 'overdue':
      return { r: 239, g: 68, b: 68 };
    default:
      return { r: 107, g: 114, b: 128 };
  }
}
