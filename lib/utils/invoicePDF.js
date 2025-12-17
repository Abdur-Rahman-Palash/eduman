import jsPDF from "jspdf";

/**
 * Generate invoice PDF for an order
 */
export function generateInvoicePDF(order) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = margin;

  // Colors
  const primaryColor = [79, 70, 229]; // indigo-600
  const textColor = [31, 41, 55]; // gray-800
  const lightGray = [156, 163, 175]; // gray-400

  // Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 50, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("EduManage", margin, 25);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Learning Management System", margin, 35);
  
  yPos = 60;

  // Invoice Title
  doc.setTextColor(...textColor);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", pageWidth - margin - 30, yPos);
  
  yPos += 15;

  // Invoice Details
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...lightGray);
  doc.text("Invoice Number:", margin, yPos);
  doc.setTextColor(...textColor);
  doc.text(`#${order.id.slice(0, 8).toUpperCase()}`, margin + 40, yPos);
  
  yPos += 7;
  doc.setTextColor(...lightGray);
  doc.text("Date:", margin, yPos);
  doc.setTextColor(...textColor);
  doc.text(new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }), margin + 40, yPos);
  
  yPos += 7;
  doc.setTextColor(...lightGray);
  doc.text("Status:", margin, yPos);
  doc.setTextColor(...textColor);
  doc.setFont("helvetica", "bold");
  doc.text(order.status, margin + 40, yPos);
  
  yPos += 20;

  // Billing Information
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...textColor);
  doc.text("Bill To:", margin, yPos);
  
  yPos += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(order.user.name || "Customer", margin, yPos);
  yPos += 6;
  doc.text(order.user.email || "", margin, yPos);
  
  if (order.user.address) {
    yPos += 6;
    doc.text(order.user.address, margin, yPos);
    if (order.user.city || order.user.state) {
      yPos += 6;
      doc.text(
        [order.user.city, order.user.state, order.user.zipCode]
          .filter(Boolean)
          .join(", "),
        margin,
        yPos
      );
    }
  }

  yPos += 15;

  // Line
  doc.setDrawColor(...lightGray);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 10;

  // Course Details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Course Details", margin, yPos);
  
  yPos += 10;

  if (order.course) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(order.course.title, margin, yPos);
    
    yPos += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...lightGray);
    doc.text(`Instructor: ${order.course.instructor.name}`, margin, yPos);
    
    yPos += 6;
    if (order.description) {
      doc.text(order.description.substring(0, 80) + "...", margin, yPos);
    }
  } else {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(order.description || "Course purchase", margin, yPos);
  }

  yPos += 15;

  // Line
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 10;

  // Price Breakdown
  const itemPrice = order.amount / 100;
  const currency = order.currency.toUpperCase();
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  
  // Subtotal
  doc.text("Subtotal:", pageWidth - margin - 60, yPos);
  doc.text(`${currency} ${itemPrice.toFixed(2)}`, pageWidth - margin, yPos, { align: "right" });
  
  yPos += 8;
  
  // Total
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Total:", pageWidth - margin - 60, yPos);
  doc.text(`${currency} ${itemPrice.toFixed(2)}`, pageWidth - margin, yPos, { align: "right" });

  yPos += 20;

  // Payment Method
  if (order.stripePaymentIntentId) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...lightGray);
    doc.text(`Payment ID: ${order.stripePaymentIntentId}`, margin, yPos);
  }

  // Footer
  const footerY = pageHeight - 30;
  doc.setDrawColor(...lightGray);
  doc.line(margin, footerY, pageWidth - margin, footerY);
  
  doc.setFontSize(8);
  doc.setTextColor(...lightGray);
  doc.text(
    "Thank you for your purchase!",
    pageWidth / 2,
    footerY + 10,
    { align: "center" }
  );
  
  doc.text(
    "For support, contact: support@edumanage.com",
    pageWidth / 2,
    footerY + 15,
    { align: "center" }
  );

  return doc;
}

