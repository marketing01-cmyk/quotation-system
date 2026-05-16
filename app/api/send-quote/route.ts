import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "RESEND_API_KEY not set. Add it to .env.local and restart the dev server." },
      { status: 500 }
    );
  }

  const body = await req.json() as {
    quoteNumber: string;
    customerName: string;
    customerEmail: string;
    contactPerson: string;
    salesperson?: string;
    createdAt: string;
    items: { description: string; quantity: number; unitPrice: number }[];
    total: number;
  };

  const { quoteNumber, customerName, customerEmail, contactPerson, salesperson, createdAt, items, total } = body;

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const tax = subtotal * 0.06;

  const itemRows = items
    .map(
      (item) => `
      <tr>
        <td style="padding:11px 16px;border-bottom:1px solid #e8e8e8;font-size:14px;color:#1a1a2e">${item.description}</td>
        <td style="padding:11px 16px;border-bottom:1px solid #e8e8e8;font-size:14px;color:#555;text-align:center">${item.quantity}</td>
        <td style="padding:11px 16px;border-bottom:1px solid #e8e8e8;font-size:14px;color:#555;text-align:right">RM ${item.unitPrice.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</td>
        <td style="padding:11px 16px;border-bottom:1px solid #e8e8e8;font-size:14px;font-weight:600;color:#1a1a2e;text-align:right">RM ${(item.quantity * item.unitPrice).toLocaleString("en-MY", { minimumFractionDigits: 2 })}</td>
      </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <div style="max-width:620px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08)">

    <!-- Header -->
    <div style="background:#1e2333;padding:28px 32px;display:flex;align-items:center;gap:14px">
      <span style="font-size:28px">🥔</span>
      <div>
        <div style="font-size:20px;font-weight:800;color:#e8eaf0;letter-spacing:-0.02em">QuoteDesk</div>
        <div style="font-size:12px;color:#8b93a8;margin-top:2px">Sales Quotation System</div>
      </div>
    </div>

    <!-- Body -->
    <div style="padding:32px">
      <p style="font-size:15px;color:#555;margin:0 0 6px">Dear <strong style="color:#1a1a2e">${contactPerson}</strong>,</p>
      <p style="font-size:15px;color:#555;margin:0 0 24px">
        Thank you for your interest. Please find below our quotation for <strong style="color:#1a1a2e">${customerName}</strong>.
      </p>

      <!-- Quote meta -->
      <div style="background:#f8f9fc;border-radius:10px;padding:16px 20px;margin-bottom:24px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div>
          <div style="font-size:11px;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px">Quote Number</div>
          <div style="font-size:16px;font-weight:800;color:#4f7ef8">${quoteNumber}</div>
        </div>
        <div>
          <div style="font-size:11px;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px">Date</div>
          <div style="font-size:14px;font-weight:600;color:#1a1a2e">${createdAt}</div>
        </div>
        ${salesperson ? `
        <div>
          <div style="font-size:11px;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px">Your Contact</div>
          <div style="font-size:14px;font-weight:600;color:#1a1a2e">${salesperson}</div>
        </div>` : ""}
      </div>

      <!-- Items table -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:8px">
        <thead>
          <tr style="background:#f0f2f8">
            <th style="padding:10px 16px;font-size:11px;font-weight:700;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;text-align:left;border-radius:8px 0 0 0">Description</th>
            <th style="padding:10px 16px;font-size:11px;font-weight:700;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;text-align:center">Qty</th>
            <th style="padding:10px 16px;font-size:11px;font-weight:700;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;text-align:right">Unit Price</th>
            <th style="padding:10px 16px;font-size:11px;font-weight:700;color:#8b93a8;text-transform:uppercase;letter-spacing:0.06em;text-align:right;border-radius:0 8px 0 0">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
      </table>

      <!-- Totals -->
      <div style="margin-left:auto;max-width:260px;margin-bottom:28px">
        <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#555">
          <span>Subtotal</span><span>RM ${subtotal.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#555">
          <span>SST (6%)</span><span>RM ${tax.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:12px 0 0;margin-top:6px;border-top:2px solid #e8e8e8;font-size:17px;font-weight:800;color:#1a1a2e">
          <span>Total</span><span style="color:#4f7ef8">RM ${total.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      <p style="font-size:14px;color:#555;margin:0 0 8px">
        To accept this quotation or if you have any questions, please reply to this email or contact your sales representative directly.
      </p>
      <p style="font-size:14px;color:#555;margin:0">We look forward to working with you 🥔</p>
    </div>

    <!-- Footer -->
    <div style="background:#f8f9fc;padding:20px 32px;border-top:1px solid #e8e8e8;text-align:center">
      <p style="font-size:12px;color:#aaa;margin:0">
        This quotation was generated by QuoteDesk · Powered by potatoes 🥔
      </p>
    </div>
  </div>
</body>
</html>`;

  const resend = new Resend(apiKey);

  // Use RESEND_FROM if you've verified a domain, otherwise falls back to Resend's test address
  const from = process.env.RESEND_FROM ?? "QuoteDesk <onboarding@resend.dev>";
  // On Resend free tier without a verified domain, you can only send to your own account email.
  // Set RESEND_TEST_TO to override the recipient during testing.
  const to = process.env.RESEND_TEST_TO ?? customerEmail;

  const { data, error } = await resend.emails.send({
    from,
    to,
    subject: `Quotation ${quoteNumber} from QuoteDesk`,
    html,
  });

  if (error) {
    return NextResponse.json({ error: error.message ?? "Resend error" }, { status: 400 });
  }

  return NextResponse.json({ success: true, id: data?.id });
}
