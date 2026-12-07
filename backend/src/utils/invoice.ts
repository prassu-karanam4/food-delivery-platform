import PDFDocument from "pdfkit";
import type { Response } from "express";
import type { OrderDocument } from "@/models/Order";
import type { HydratedDocument } from "mongoose";

/** Streams a simple, correctly-formatted invoice PDF directly to the response. */
export function streamInvoicePdf(res: Response, order: HydratedDocument<OrderDocument>) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=invoice-${order.orderNumber}.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text("FastBite", { continued: true }).fontSize(10).text("  Tax Invoice", { align: "left" });
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor("#6B7280");
  doc.text(`Invoice #: ${order.orderNumber}`);
  doc.text(`Date: ${new Date(order.createdAt as unknown as string).toLocaleDateString("en-IN")}`);
  doc.moveDown(1);

  doc.fillColor("#111827").fontSize(12).text("Delivered to:");
  doc.fontSize(10).fillColor("#6B7280");
  doc.text(
    `${order.deliveryAddress.line1}${order.deliveryAddress.line2 ? ", " + order.deliveryAddress.line2 : ""}`
  );
  doc.text(`${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}`);
  doc.moveDown(1);

  doc.fillColor("#111827").fontSize(12).text("Items");
  doc.moveDown(0.3);

  const tableTop = doc.y;
  doc.fontSize(9).fillColor("#6B7280");
  doc.text("Item", 50, tableTop);
  doc.text("Qty", 350, tableTop);
  doc.text("Price", 400, tableTop);
  doc.text("Amount", 470, tableTop);
  doc.moveDown(0.5);
  doc
    .moveTo(50, doc.y)
    .lineTo(545, doc.y)
    .strokeColor("#E5E9F0")
    .stroke();
  doc.moveDown(0.3);

  doc.fillColor("#111827").fontSize(10);
  for (const item of order.items) {
    const rowY = doc.y;
    doc.text(item.name, 50, rowY, { width: 280 });
    doc.text(String(item.quantity), 350, rowY);
    doc.text(`Rs ${item.price}`, 400, rowY);
    doc.text(`Rs ${item.price * item.quantity}`, 470, rowY);
    doc.moveDown(0.6);
  }

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#E5E9F0").stroke();
  doc.moveDown(0.5);

  const summaryRow = (label: string, value: string, bold = false) => {
    const rowY = doc.y;
    doc.fontSize(10).fillColor(bold ? "#111827" : "#6B7280").font(bold ? "Helvetica-Bold" : "Helvetica");
    doc.text(label, 400, rowY, { width: 70 });
    doc.text(value, 470, rowY, { width: 75 });
    doc.font("Helvetica");
    doc.y = rowY + 16;
  };

  summaryRow("Subtotal", `Rs ${order.subtotal}`);
  if (order.discount > 0) summaryRow("Discount", `- Rs ${order.discount}`);
  summaryRow("Delivery fee", order.deliveryFee === 0 ? "Free" : `Rs ${order.deliveryFee}`);
  summaryRow("Platform fee", `Rs ${order.platformFee}`);
  summaryRow("Taxes", `Rs ${order.taxes}`);
  doc.moveDown(0.2);
  summaryRow("Total paid", `Rs ${order.total}`, true);

  doc.moveDown(2);
  doc.fontSize(8).fillColor("#9CA3AF").text("This is a system-generated invoice and does not require a signature.", 50, doc.y, {
    align: "center",
    width: 495,
  });

  doc.end();
}
