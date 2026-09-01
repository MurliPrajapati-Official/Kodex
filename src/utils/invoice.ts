import { OrderRecord, Product } from '../types';

export const generateAndDownloadInvoice = (
  order: Partial<OrderRecord>,
  product: Product,
  fallbackCustomerName?: string,
  fallbackCustomerEmail?: string
) => {
  const orderId = order.orderId || `KDX-${Date.now().toString().slice(-6)}`;
  const date = order.purchaseDate || new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const customerName = order.customerName || fallbackCustomerName || 'Valued Customer';
  const customerEmail = order.customerEmail || fallbackCustomerEmail || 'customer@kodex.store';
  const pricePaid = order.pricePaid !== undefined ? order.pricePaid : product.price;
  const paymentMethod = order.paymentMethod || 'UPI (Direct)';
  const isFree = pricePaid === 0;

  const invoiceHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Invoice #${orderId} - KODEX</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { background: #f7f7f7; color: #171717; padding: 40px 20px; }
    .invoice-card { max-width: 680px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e5e5; border-radius: 12px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #171717; padding-bottom: 24px; margin-bottom: 28px; }
    .brand { font-size: 24px; font-weight: 900; letter-spacing: -0.5px; font-family: Georgia, serif; }
    .brand-sub { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #737373; margin-top: 4px; }
    .inv-title { text-align: right; }
    .inv-title h2 { font-size: 20px; font-weight: 700; color: #171717; }
    .inv-meta { font-size: 12px; color: #737373; margin-top: 4px; }
    .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 32px; font-size: 13px; }
    .party-title { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #a3a3a3; font-weight: 700; margin-bottom: 6px; }
    .party-name { font-weight: 700; color: #171717; font-size: 14px; }
    .party-detail { color: #525252; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #737373; border-bottom: 1px solid #e5e5e5; padding: 10px 0; }
    th.num, td.num { text-align: right; }
    td { padding: 14px 0; border-bottom: 1px solid #f0f0f0; font-size: 13px; vertical-align: top; }
    .item-name { font-weight: 700; color: #171717; font-size: 14px; }
    .item-desc { font-size: 11px; color: #737373; margin-top: 2px; }
    .totals { margin-left: auto; width: 260px; font-size: 13px; margin-bottom: 32px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; color: #525252; }
    .totals-row.grand { border-top: 2px solid #171717; margin-top: 6px; padding-top: 10px; font-size: 16px; font-weight: 800; color: #171717; }
    .status-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .footer { border-top: 1px solid #f0f0f0; padding-top: 20px; font-size: 11px; color: #737373; text-align: center; line-height: 1.6; }
    .print-bar { max-width: 680px; margin: 0 auto 16px auto; display: flex; justify-content: space-between; align-items: center; }
    .print-btn { background: #171717; color: #ffffff; border: none; padding: 10px 18px; font-size: 12px; font-weight: 700; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
    .print-btn:hover { background: #000000; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .invoice-card { border: none; box-shadow: none; padding: 0; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <span style="font-size: 13px; color: #525252;">Official Tax Invoice / Purchase Receipt</span>
    <button class="print-btn" onclick="window.print()">Print or Save as PDF</button>
  </div>

  <div class="invoice-card">
    <div class="header">
      <div>
        <div class="brand">KODEX</div>
        <div class="brand-sub">Digital Assets & Developer Store</div>
      </div>
      <div class="inv-title">
        <h2>INVOICE</h2>
        <div class="inv-meta">#${orderId}</div>
        <div class="inv-meta">Date: ${date}</div>
        <div style="margin-top: 6px;">
          <span class="status-badge">${isFree ? 'Community Grant' : 'Paid & Confirmed'}</span>
        </div>
      </div>
    </div>

    <div class="parties">
      <div>
        <div class="party-title">Billed From</div>
        <div class="party-name">KODEX Platforms</div>
        <div class="party-detail">Digital Software & Systems</div>
        <div class="party-detail">support@kodex.store</div>
        <div class="party-detail">India</div>
      </div>
      <div>
        <div class="party-title">Billed To</div>
        <div class="party-name">${customerName}</div>
        <div class="party-detail">${customerEmail}</div>
        <div class="party-detail">Payment: ${paymentMethod}</div>
        ${order.transactionId ? `<div class="party-detail">Ref / UTR: <strong>${order.transactionId}</strong></div>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Deliverable Description</th>
          <th style="width: 80px;">License</th>
          <th style="width: 50px;">Qty</th>
          <th class="num" style="width: 90px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <div class="item-name">${product.name}</div>
            <div class="item-desc">SKU: ${product.sku || 'KODEX-RES'} • Full Document & Master Resources Access</div>
          </td>
          <td>${isFree ? 'Community' : 'Single-Seat'}</td>
          <td>1</td>
          <td class="num">₹${pricePaid}</td>
        </tr>
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row">
        <span>Subtotal</span>
        <span>₹${pricePaid}</span>
      </div>
      <div class="totals-row">
        <span>Taxes (GST Inclusive)</span>
        <span>₹0.00</span>
      </div>
      <div class="totals-row grand">
        <span>Total Paid</span>
        <span>₹${pricePaid}</span>
      </div>
    </div>

    <div class="footer">
      <p>Thank you for your business. Your access to this master resource is permanently saved in your KODEX account.</p>
      <p>For technical support, inquiries or billing assistance, contact <strong>support@kodex.store</strong>.</p>
    </div>
  </div>
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(invoiceHtml);
    printWindow.document.close();
  } else {
    // Fallback if popup blocked: Download as .html file
    const blob = new Blob([invoiceHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${orderId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};
