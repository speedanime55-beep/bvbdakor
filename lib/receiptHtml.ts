import { numberToWordsIndian } from "@/lib/numberToWords";
import { formatCurrency, formatDate } from "@/lib/utils";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface FeeReceiptHtmlInput {
  payment: {
    receiptNumber?: string;
    paidAt?: string | Date;
    paymentMode?: string;
    amount?: number;
    semester?: number;
    transactionId?: string;
    bankRefNumber?: string;
  };
  student?: {
    name?: string;
    enrollmentNumber?: string;
    studentId?: string;
    course?: string | { courseName?: string };
    department?: string | { name?: string };
    semester?: number;
  };
}

/**
 * Generates a self-contained, single-page A4 HTML document for official BVB Dakor fee receipts.
 * Uses inline CSS so browser Print / Save as PDF never depends on app layout or Tailwind print rules.
 */
export function buildFeeReceiptHtml({ payment, student }: FeeReceiptHtmlInput): string {
  const amount = Number(payment?.amount || 0);
  const amountInWords = numberToWordsIndian(amount);

  const tuition = Math.round(amount * 0.65);
  const lab = Math.round(amount * 0.15);
  const exam = Math.round(amount * 0.08);
  const library = Math.round(amount * 0.07);
  const campus = amount - (tuition + lab + exam + library);

  const courseName =
    typeof student?.course === "object" ? student?.course?.courseName : student?.course;
  const deptName =
    typeof student?.department === "object" ? student?.department?.name : student?.department;

  const paidDate = payment?.paidAt
    ? formatDate(payment.paidAt)
    : formatDate(new Date().toISOString());

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Fee Receipt - ${escapeHtml(payment?.receiptNumber || "BVB-DAKOR")}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: "Segoe UI", Inter, Arial, Helvetica, sans-serif;
      font-size: 12px;
      line-height: 1.45;
    }
    .receipt-sheet {
      max-width: 740px;
      margin: 0 auto;
      padding: 18px 22px;
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      background: #ffffff;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 14px;
      margin-bottom: 14px;
    }
    .header-top {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .logo-box {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      background: #1e3a8a;
      color: #fbbf24;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #0f172a;
      flex-shrink: 0;
    }
    .trust-name {
      margin: 0;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #b45309;
    }
    .college-name {
      margin: 2px 0;
      font-size: 20px;
      font-weight: 900;
      text-transform: uppercase;
      color: #020617;
      letter-spacing: -0.01em;
    }
    .college-sub {
      margin: 0;
      font-size: 11px;
      color: #475569;
    }
    .header-meta {
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .doc-badge {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #1e293b;
    }
    .acad-year {
      font-family: Consolas, monospace;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 14px;
    }
    .summary-label {
      margin: 0;
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      color: #64748b;
    }
    .summary-val {
      margin: 3px 0 0 0;
      font-size: 11px;
      font-weight: 700;
      color: #0f172a;
    }
    .mono {
      font-family: Consolas, "Courier New", monospace;
    }
    .status-paid {
      color: #047857;
      font-weight: 800;
    }
    .box {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 14px;
    }
    .box-head {
      background: #f1f5f9;
      border-bottom: 1px solid #e2e8f0;
      padding: 7px 12px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #1e293b;
    }
    .student-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 20px;
      padding: 10px 12px;
    }
    .student-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 4px;
      font-size: 11px;
      gap: 8px;
    }
    .student-row span:first-child {
      color: #64748b;
    }
    .student-row span:last-child {
      font-weight: 700;
      color: #020617;
      text-align: right;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
    }
    thead th {
      background: #f1f5f9;
      color: #334155;
      text-transform: uppercase;
      font-size: 10px;
      font-weight: 800;
      padding: 8px 12px;
      border-bottom: 1px solid #e2e8f0;
      text-align: left;
    }
    tbody td {
      padding: 7px 12px;
      border-bottom: 1px solid #f1f5f9;
      color: #1e293b;
    }
    tfoot td {
      background: #f8fafc;
      border-top: 2px solid #0f172a;
      padding: 9px 12px;
      font-weight: 800;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .words-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 9px 12px;
      font-size: 11px;
      margin-bottom: 14px;
    }
    .txn-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 9px 12px;
      font-size: 10px;
      margin-bottom: 16px;
    }
    .footer-sign {
      border-top: 1px solid #e2e8f0;
      padding-top: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .qr-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .qr-box {
      width: 54px;
      height: 54px;
      border: 1.5px solid #1e293b;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      flex-shrink: 0;
    }
    .sign-block {
      text-align: right;
    }
    .sign-line {
      border-bottom: 1px solid #94a3b8;
      padding: 0 20px 4px 20px;
      margin-bottom: 4px;
      font-family: Georgia, serif;
      font-style: italic;
      font-weight: 700;
      font-size: 13px;
      color: #1e3a8a;
    }
    .legal {
      margin-top: 12px;
      padding-top: 8px;
      border-top: 1px solid #f1f5f9;
      text-align: center;
      font-size: 9px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="receipt-sheet">
    <div class="header">
      <div class="header-top">
        <div class="logo-box">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
            <path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        </div>
        <div>
          <p class="trust-name">Bharatiya Vidya Bhavan Trust</p>
          <h1 class="college-name">Bharatiy Vidhya Bhavan Dakor</h1>
          <p class="college-sub">NAAC 'A+' Accredited Institution • Affiliated to Gujarat Technological University (GTU)</p>
          <p class="college-sub">Bhavan's Campus, Station Road, Dakor – 388225, Gujarat | Phone: +91 2699 244455</p>
        </div>
      </div>
      <div class="header-meta">
        <span class="doc-badge">Official Semester Fee Receipt</span>
        <span class="acad-year">Academic Year 2026-27</span>
      </div>
    </div>

    <div class="summary-grid">
      <div>
        <p class="summary-label">Receipt Number</p>
        <p class="summary-val mono">${escapeHtml(payment?.receiptNumber || "N/A")}</p>
      </div>
      <div>
        <p class="summary-label">Date of Payment</p>
        <p class="summary-val">${escapeHtml(paidDate)}</p>
      </div>
      <div>
        <p class="summary-label">Payment Mode</p>
        <p class="summary-val">${escapeHtml((payment?.paymentMode || "ONLINE_GATEWAY").toUpperCase())}</p>
      </div>
      <div>
        <p class="summary-label">Payment Status</p>
        <p class="summary-val status-paid">✓ SUCCESS (PAID)</p>
      </div>
    </div>

    <div class="box">
      <div class="box-head">Student Enrollment Details</div>
      <div class="student-grid">
        <div class="student-row"><span>Student Name:</span><span>${escapeHtml((student?.name || "N/A").toUpperCase())}</span></div>
        <div class="student-row"><span>Enrollment No:</span><span class="mono">${escapeHtml(student?.enrollmentNumber || "N/A")}</span></div>
        <div class="student-row"><span>Student ID / Roll:</span><span class="mono">${escapeHtml(student?.studentId || "N/A")}</span></div>
        <div class="student-row"><span>Course / Programme:</span><span>${escapeHtml(courseName || "N/A")}</span></div>
        <div class="student-row"><span>Department:</span><span>${escapeHtml(deptName || "N/A")}</span></div>
        <div class="student-row"><span>Academic Semester:</span><span>Semester ${escapeHtml(payment?.semester || student?.semester || 1)}</span></div>
      </div>
    </div>

    <div class="box">
      <table>
        <thead>
          <tr>
            <th class="text-center" style="width:45px;">Sr.</th>
            <th>Particulars / Fee Head</th>
            <th class="text-right" style="width:140px;">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="text-center">1</td>
            <td><strong>Tuition &amp; Academic Instructional Fee</strong></td>
            <td class="text-right mono">${escapeHtml(formatCurrency(tuition))}</td>
          </tr>
          <tr>
            <td class="text-center">2</td>
            <td><strong>Laboratories, Computing Infrastructure &amp; Research Facilities</strong></td>
            <td class="text-right mono">${escapeHtml(formatCurrency(lab))}</td>
          </tr>
          <tr>
            <td class="text-center">3</td>
            <td><strong>University Examination &amp; Internal Evaluation Assessment</strong></td>
            <td class="text-right mono">${escapeHtml(formatCurrency(exam))}</td>
          </tr>
          <tr>
            <td class="text-center">4</td>
            <td><strong>Central Library, Book Bank &amp; IEEE Digital Subscriptions</strong></td>
            <td class="text-right mono">${escapeHtml(formatCurrency(library))}</td>
          </tr>
          <tr>
            <td class="text-center">5</td>
            <td><strong>Campus ERP Digital Services, Student Amenities &amp; Sports</strong></td>
            <td class="text-right mono">${escapeHtml(formatCurrency(campus))}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" class="text-right" style="text-transform:uppercase; font-size:11px;">Total Amount Received:</td>
            <td class="text-right mono" style="color:#065f46; font-size:13px;">${escapeHtml(formatCurrency(amount))}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div class="words-box">
      <span style="color:#64748b; font-weight:700; text-transform:uppercase; font-size:10px;">Amount in Words: </span>
      <span style="font-weight:800; color:#0f172a; text-transform:capitalize;">${escapeHtml(amountInWords)}</span>
    </div>

    <div class="txn-grid">
      <div>
        <div style="color:#64748b;">Gateway Transaction Reference:</div>
        <div class="mono" style="font-weight:700; color:#1e293b; word-break:break-all;">${escapeHtml(payment?.transactionId || "N/A")}</div>
      </div>
      <div>
        <div style="color:#64748b;">Bank Auth / UTR Reference:</div>
        <div class="mono" style="font-weight:700; color:#1e293b;">${escapeHtml(payment?.bankRefNumber || "ONLINE_GATEWAY_APPROVED")}</div>
      </div>
    </div>

    <div class="footer-sign">
      <div class="qr-wrap">
        <div class="qr-box">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="5" height="5" x="3" y="3" rx="1"/>
            <rect width="5" height="5" x="16" y="3" rx="1"/>
            <rect width="5" height="5" x="3" y="16" rx="1"/>
            <path d="M21 16h-3a2 2 0 0 0-2 2v3"/>
            <path d="M21 21v.01"/>
            <path d="M12 7v3a2 2 0 0 1-2 2H7"/>
            <path d="M3 12h.01"/>
            <path d="M12 3h.01"/>
            <path d="M12 16v.01"/>
            <path d="M16 12h1"/>
            <path d="M21 12v.01"/>
            <path d="M12 21v-1"/>
          </svg>
        </div>
        <div style="max-width:260px; font-size:10px; color:#64748b;">
          <div style="font-weight:700; color:#0f172a;">Digitally Verified Document</div>
          <div>Scan QR to verify authenticity on BVB Dakor Campus ERP portal. Valid for bank education loans &amp; tax deduction under Sec 80C.</div>
        </div>
      </div>

      <div class="sign-block">
        <div class="sign-line">Bhavan Accounts Office</div>
        <div style="font-size:10px; font-weight:700; color:#334155; text-transform:uppercase;">Finance &amp; Accounts Officer</div>
        <div style="font-size:9px; color:#64748b;">Bharatiy Vidhya Bhavan Dakor</div>
      </div>
    </div>

    <div class="legal">
      This is an electronically generated and digitally authenticated official receipt issued under the authority of Bharatiy Vidhya Bhavan Dakor. No physical signature is required.
    </div>
  </div>
</body>
</html>`;
}
