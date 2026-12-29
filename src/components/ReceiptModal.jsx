import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Share2,
  ShieldAlert,
  Lock,
} from 'lucide-react';

export default function ReceiptModal({ transaction, onClose }) {
  const [shared, setShared] = useState(false);
  const [reported, setReported] = useState(false);

  if (!transaction) return null;

  const isCompleted = transaction.status === 'completed';
  const isPending = transaction.status === 'pending';

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-3 sm:p-4 animate-fade-in">
      <div className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl">
        {/* Top Bar */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
            <Lock size={12} className="text-[#0F766E]" />
            Digital Receipt
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Close receipt"
          >
            <X size={18} />
          </button>
        </div>

        {/* Status Hero */}
        <div className="px-5 pt-2 pb-5 text-center border-b border-dashed border-gray-200">
          <div
            className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center ${
              isCompleted
                ? 'bg-[#ECFDF5] text-[#10B981]'
                : isPending
                ? 'bg-[#FEF3C7] text-[#F59E0B]'
                : 'bg-[#FEE2E2] text-[#EF4444]'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 size={30} />
            ) : isPending ? (
              <Clock size={30} />
            ) : (
              <AlertCircle size={30} />
            )}
          </div>

          <p
            className={`mt-2.5 text-xs font-extrabold uppercase tracking-wide ${
              isCompleted
                ? 'text-[#047857]'
                : isPending
                ? 'text-[#B45309]'
                : 'text-[#DC2626]'
            }`}
          >
            {isCompleted
              ? 'Paid & Confirmed'
              : isPending
              ? 'Waiting for PIN approval'
              : 'Transaction Failed'}
          </p>

          <h3 className="mt-1 font-display text-3xl font-extrabold text-[#111827]">
            GH₵ {transaction.amount.toFixed(2)}
          </h3>
          <p className="mt-1 text-xs text-[#6B7280]">{transaction.timestamp}</p>
        </div>

        {/* Details */}
        <div className="px-5 py-4 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Transaction ID</span>
            <span className="font-bold text-[#111827]">{transaction.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">
              {transaction.type === 'received' ? 'From' : 'Recipient'}
            </span>
            <span className="font-bold text-[#111827]">
              {transaction.counterparty}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Verified Account</span>
            <span className="font-semibold text-[#111827]">
              {transaction.resolvedName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Payment Rail</span>
            <span className="font-semibold text-[#111827]">{transaction.rail}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Fee</span>
            <span className="font-semibold text-[#10B981]">
              GH₵ {(transaction.fee || 0).toFixed(2)}
            </span>
          </div>
          {transaction.note && (
            <div className="flex justify-between gap-4">
              <span className="text-[#6B7280] shrink-0">Note</span>
              <span className="font-medium text-[#374151] text-right">
                {transaction.note}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 pt-2 space-y-2">
          <button
            type="button"
            onClick={() => setShared(true)}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 size={16} />
            <span>{shared ? 'Receipt Copied & Ready to Share!' : 'Share Receipt'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReported(true)}
            className="w-full min-h-[40px] rounded-xl text-xs font-semibold text-[#EF4444] hover:bg-red-50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldAlert size={14} />
            <span>{reported ? 'Issue logged with Bila Support' : 'Report Issue'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
