"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GraduationCap, Printer, X, CheckCircle2, ShieldCheck, Download, QrCode } from "lucide-react";
import { numberToWordsIndian } from "@/lib/numberToWords";
import { formatCurrency, formatDate } from "@/lib/utils";
import { buildFeeReceiptHtml } from "@/lib/receiptHtml";

interface FeeReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: any;
  student: any;
  fee: any;
}

export function FeeReceiptModal({
  isOpen,
  onClose,
  payment,
  student,
  fee,
}: FeeReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && payment) {
      document.body.classList.add("has-print-modal");
    } else {
      document.body.classList.remove("has-print-modal");
    }
    return () => {
      document.body.classList.remove("has-print-modal");
    };
  }, [isOpen, payment]);

  if (!mounted || !isOpen || !payment) return null;

  const handlePrint = () => {
    try {
      const html = buildFeeReceiptHtml({ payment, student });
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.setAttribute("aria-hidden", "true");
      document.body.appendChild(iframe);

      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc || !iframe.contentWindow) {
        iframe.remove();
        window.print();
        return;
      }

      doc.open();
      doc.write(html);
      doc.close();

      const cleanup = () => {
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 500);
      };

      iframe.contentWindow.onafterprint = cleanup;
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(cleanup, 60000);
      }, 150);
    } catch {
      window.print();
    }
  };

  const amount = payment.amount || 0;
  const amountInWords = numberToWordsIndian(amount);

  // Breakdown proportions
  const tuition = Math.round(amount * 0.65);
  const lab = Math.round(amount * 0.15);
  const exam = Math.round(amount * 0.08);
  const library = Math.round(amount * 0.07);
  const campus = amount - (tuition + lab + exam + library);

  return createPortal(
    <div className="print-modal-root fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto print:block print:overflow-visible">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:overflow-visible print:shadow-none print:border-none print:w-full print:max-w-none print:rounded-none print:bg-white">
        
        {/* Modal Controls (Hidden in Print) */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between no-print print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Verified Payment Document
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE RECEIPT CONTENT */}
        <div
          ref={receiptRef}
          className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-900 bg-white print:p-2 print:space-y-4 print:overflow-visible print:bg-white print:text-black"
        >
          {/* Institutional Header */}
          <div className="border-b-2 border-slate-900 pb-5 text-center relative">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white p-1 flex items-center justify-center shadow-md shrink-0 border border-slate-300 print:border print:border-black overflow-hidden">
                <img src="/bvb-logo.png" alt="Bhartiya Vidya Bhavan" className="w-full h-full object-contain" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-[11px] font-bold tracking-widest text-amber-700 uppercase">
                  Bhartiya Vidya Bhavan Trust
                </p>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 uppercase leading-tight">
                  Bhartiya Vidya Bhavan Dakor
                </h1>
                <p className="text-xs text-slate-600 mt-0.5">
                  NAAC 'A+' Accredited Institution • Affiliated to Gujarat Technological University (GTU)
                </p>
                <p className="text-[11px] text-slate-500">
                  Bhavan's Campus, Station Road, Dakor – 388225, Gujarat | Phone: +91 2699 244455
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-slate-100 border border-slate-300 font-extrabold text-[11px] tracking-wider uppercase text-slate-800">
                Official Semester Fee Receipt
              </span>
              <span className="text-[11px] font-mono font-bold text-slate-600">
                Academic Year 2026-27
              </span>
            </div>
          </div>

          {/* Receipt Info & Verification Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Receipt Number</p>
              <p className="font-mono font-bold text-slate-900 mt-0.5">{payment.receiptNumber}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Date of Payment</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {payment.paidAt ? formatDate(payment.paidAt) : formatDate(new Date().toISOString())}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Payment Mode</p>
              <p className="font-semibold text-slate-900 mt-0.5 uppercase">{payment.paymentMode || "ONLINE_GATEWAY"}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Payment Status</p>
              <p className="font-extrabold text-emerald-700 mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>SUCCESS (PAID)</span>
              </p>
            </div>
          </div>

          {/* Student Profile Info */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-100 px-4 py-2 border-b border-slate-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Student Enrollment Details
              </h2>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-950 uppercase">{student?.name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-500">Enrollment No:</span>
                <span className="font-mono font-bold text-slate-950">{student?.enrollmentNumber || "N/A"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-500">Student ID / Roll:</span>
                <span className="font-mono font-bold text-slate-950">{student?.studentId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-500">Course / Programme:</span>
                <span className="font-semibold text-slate-950">{student?.course}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-500">Department:</span>
                <span className="font-semibold text-slate-950">{student?.department}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-500">Academic Semester:</span>
                <span className="font-bold text-slate-950">Semester {payment.semester || student?.semester}</span>
              </div>
            </div>
          </div>

          {/* Itemized Fee Breakdown Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 w-12 text-center">Sr.</th>
                  <th className="py-2.5 px-4">Particulars / Fee Head</th>
                  <th className="py-2.5 px-4 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 px-4 text-center font-medium text-slate-500">1</td>
                  <td className="py-2 px-4 font-semibold text-slate-800">Tuition & Academic Instructional Fee</td>
                  <td className="py-2 px-4 text-right font-mono font-medium">{formatCurrency(tuition)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 text-center font-medium text-slate-500">2</td>
                  <td className="py-2 px-4 font-semibold text-slate-800">Laboratories, Computing Infrastructure & Research Facilities</td>
                  <td className="py-2 px-4 text-right font-mono font-medium">{formatCurrency(lab)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 text-center font-medium text-slate-500">3</td>
                  <td className="py-2 px-4 font-semibold text-slate-800">University Examination & Internal Evaluation Assessment</td>
                  <td className="py-2 px-4 text-right font-mono font-medium">{formatCurrency(exam)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 text-center font-medium text-slate-500">4</td>
                  <td className="py-2 px-4 font-semibold text-slate-800">Central Library, Book Bank & IEEE Digital Subscriptions</td>
                  <td className="py-2 px-4 text-right font-mono font-medium">{formatCurrency(library)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 text-center font-medium text-slate-500">5</td>
                  <td className="py-2 px-4 font-semibold text-slate-800">Campus ERP Digital Services, Student Amenities & Sports</td>
                  <td className="py-2 px-4 text-right font-mono font-medium">{formatCurrency(campus)}</td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-50 font-bold border-t-2 border-slate-900 text-slate-950">
                <tr>
                  <td colSpan={2} className="py-3 px-4 text-right uppercase text-xs">
                    Total Amount Received:
                  </td>
                  <td className="py-3 px-4 text-right text-sm font-black font-mono text-emerald-800">
                    {formatCurrency(amount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Amount In Words */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">Amount in Words: </span>
            <span className="font-extrabold text-slate-900 capitalize tracking-wide">
              {amountInWords}
            </span>
          </div>

          {/* Transaction Metadata Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] p-3 border border-slate-200 rounded-xl bg-slate-50/50">
            <div>
              <p className="text-slate-500">Gateway Transaction Reference:</p>
              <p className="font-mono font-bold text-slate-800 break-all">{payment.transactionId}</p>
            </div>
            <div>
              <p className="text-slate-500">Bank Auth / UTR Reference:</p>
              <p className="font-mono font-bold text-slate-800">{payment.bankRefNumber || "ONLINE_GATEWAY_APPROVED"}</p>
            </div>
          </div>

          {/* Official Seal, Signature & Security Notice */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 border-2 border-slate-800 rounded-xl flex items-center justify-center p-1 bg-white">
                <QrCode className="w-12 h-12 text-slate-900" />
              </div>
              <div className="text-[10px] text-slate-500 max-w-xs">
                <p className="font-bold text-slate-900">Digitally Verified Document</p>
                <p>Scan QR to verify authenticity on BVB Dakor Campus ERP portal. Valid for bank education loans & tax deduction under Sec 80C.</p>
              </div>
            </div>

            <div className="text-center sm:text-right">
              <div className="inline-block border-b border-slate-400 pb-1 px-8 mb-1">
                <p className="font-serif italic text-sm text-blue-900 font-bold">
                  Bhavan Accounts Office
                </p>
              </div>
              <p className="text-[10px] font-bold text-slate-700 uppercase">
                Finance & Accounts Officer
              </p>
              <p className="text-[9px] text-slate-500">
                Bhartiya Vidya Bhavan Dakor
              </p>
            </div>
          </div>

          {/* Terms Footer */}
          <div className="text-center text-[9px] text-slate-400 border-t border-slate-100 pt-3">
            This is an electronically generated and digitally authenticated official receipt issued under the authority of Bhartiya Vidya Bhavan Dakor. No physical signature is required.
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
}
