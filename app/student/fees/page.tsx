"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  AlertCircle,
  ShieldCheck,
  Receipt,
  ArrowRight,
  FileText,
  BadgeCheck,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { PaymentGatewayModal } from "@/components/fees/PaymentGatewayModal";
import { FeeReceiptModal } from "@/components/fees/FeeReceiptModal";

export default function StudentFeesPage() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [selectedReceiptPayment, setSelectedReceiptPayment] = useState<any | null>(null);

  const fetchFeeData = () => {
    setLoading(true);
    fetch("/api/student/fees")
      .then((r) => r.json())
      .then((res) => {
        if (res.error) {
          toast.error(res.error);
        } else {
          setData(res);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load fee information");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchFeeData();
  }, []);

  const handlePaymentSuccess = (result: any) => {
    toast.success("Payment Received!", "Your semester fee receipt has been issued.");
    fetchFeeData();
    if (result.payment) {
      setSelectedReceiptPayment(result.payment);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header
          title="Fees & Online Payments"
          subtitle="Manage your semester fees, pay online, and download verified receipts"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-100 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  const student = data?.student;
  const fee = data?.fee;
  const breakdown = data?.breakdown || [];
  const paymentHistory = data?.paymentHistory || [];

  const isFullyPaid = fee?.paymentStatus === "PAID";
  const pendingAmount = fee?.pendingFee || 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <Header
        title="Fees & Online Payments"
        subtitle="Manage your academic tuition fees, execute online payments, and download official fee receipts"
      />

      {/* 1. TOP METRIC STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Semester Fee</p>
          <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {formatCurrency(fee?.totalFee || 0)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Semester {student?.semester} Applicable</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Total Paid Amount</p>
          <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {formatCurrency(fee?.paidFee || 0)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">{paymentHistory.length} Recorded Payment(s)</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Outstanding Due</p>
          <p className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 mt-1 font-mono">
            {formatCurrency(pendingAmount)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {pendingAmount > 0 ? "Immediate Clearance Advised" : "Nil Balance"}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Status</p>
          <div className="mt-1">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isFullyPaid
                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900"
                  : fee?.paymentStatus === "PARTIALLY_PAID"
                  ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900"
                  : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
              }`}
            >
              {isFullyPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              <span>{fee?.paymentStatus || "PENDING"}</span>
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Accounts Ledger Verified</p>
        </div>
      </div>

      {/* 2. PAYMENT CALL-TO-ACTION OR CLEARANCE BANNER */}
      {!isFullyPaid ? (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-400/30">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Semester Fee Pending</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">
              Pay Your Semester {student?.semester} Fee Online
            </h2>
            <p className="text-xs text-blue-200 max-w-xl">
              Pay securely via UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards, or Net Banking to download your official semester fee receipt instantly.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-center sm:items-end gap-2">
            <p className="text-xs text-slate-300">Amount Due: <span className="font-bold text-white text-base font-mono">{formatCurrency(pendingAmount)}</span></p>
            <button
              onClick={() => setIsGatewayOpen(true)}
              className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-400/25 flex items-center gap-2 transition-all transform active:scale-95"
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay Now via Gateway</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <BadgeCheck className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-base font-bold text-emerald-900 dark:text-emerald-200">
                Semester Fees Cleared (No Dues Outstanding)
              </h2>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                All tuition, examination, and laboratory dues for Semester {student?.semester} have been settled.
              </p>
            </div>
          </div>
          {paymentHistory.length > 0 && (
            <button
              onClick={() => setSelectedReceiptPayment(paymentHistory[0])}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>Print Latest Receipt</span>
            </button>
          )}
        </div>
      )}

      {/* 3. FEE BREAKDOWN & PAYMENT HISTORY TABS / SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Official Semester Fee Structure */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Semester Fee Structure
                </h3>
                <p className="text-xs text-slate-500">Government & GTU Approved Academic Heads</p>
              </div>
              <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {breakdown.map((item: any, idx: number) => (
                <div key={idx} className="py-3 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{item.head}</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t-2 border-slate-900 dark:border-slate-700 flex items-center justify-between font-bold text-sm">
              <span className="text-slate-900 dark:text-white">Total Semester Charges</span>
              <span className="font-mono text-blue-600 dark:text-blue-400 font-black">{formatCurrency(fee?.totalFee || 0)}</span>
            </div>
          </div>

          {/* Quick Notice Card */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Tax Exemption & Education Loan</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">
              All official BVB Dakor receipts generated through this portal are valid for claiming Income Tax rebate under Section 80C and bank education loan disbursement.
            </p>
          </div>
        </div>

        {/* Right Column: Payment History & Receipts */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Transaction History & E-Receipts
              </h3>
              <p className="text-xs text-slate-500">View and print all authorized fee receipts</p>
            </div>
            <Badge variant="outline" size="sm">
              {paymentHistory.length} Receipts
            </Badge>
          </div>

          {paymentHistory.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                <FileText className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No fee payment records yet
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Once you make a fee payment via the online gateway, your official verified challan and receipt will appear here.
              </p>
              {pendingAmount > 0 && (
                <button
                  onClick={() => setIsGatewayOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pay Now</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3 px-3">Receipt No.</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Mode</th>
                    <th className="py-3 px-3">Amount Paid</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paymentHistory.map((pmt: any) => (
                    <tr key={pmt.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400 block">
                          {pmt.receiptNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {pmt.transactionId?.substring(0, 18)}...
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {formatDate(pmt.paidAt)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold text-[10px] text-slate-700 dark:text-slate-300 uppercase">
                          {pmt.paymentMode || "UPI"}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(pmt.amount)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setSelectedReceiptPayment(pmt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400 font-bold text-xs transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 4. PAYMENT GATEWAY MODAL */}
      <PaymentGatewayModal
        isOpen={isGatewayOpen}
        onClose={() => setIsGatewayOpen(false)}
        student={student}
        fee={fee}
        payableAmount={pendingAmount}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* 5. OFFICIAL PRINTABLE RECEIPT MODAL */}
      <FeeReceiptModal
        isOpen={!!selectedReceiptPayment}
        onClose={() => setSelectedReceiptPayment(null)}
        payment={selectedReceiptPayment}
        student={student}
        fee={fee}
      />
    </div>
  );
}
