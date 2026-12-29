import React, { useState } from 'react';
import {
  Send,
  ArrowDownLeft,
  QrCode,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  Wallet,
} from 'lucide-react';

const TX_FILTERS = ['All', 'Completed', 'Pending', 'Failed'];

export default function PayTab({
  rails,
  transactions,
  onSelectTransaction,
  onOpenAction,
  onLinkRail,
  isOffline,
}) {
  const [filter, setFilter] = useState('All');

  const totalSent = transactions
    .filter((t) => t.type === 'sent' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = transactions
    .filter((t) => t.type === 'received' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredTx = transactions.filter((tx) => {
    if (filter === 'All') return true;
    return tx.status === filter.toLowerCase();
  });

  return (
    <div className="h-full flex flex-col bg-[#F8F9FA] overflow-y-auto">
      {/* Header */}
      <header className="px-4 pt-4 pb-3 bg-white border-b border-gray-100">
        <h1 className="font-display text-xl font-bold text-[#111827]">Pay Hub</h1>
        <p className="text-xs text-[#6B7280]">
          Instant MoMo, Telecel, AT Money &amp; Sao Pay transfers
        </p>
      </header>

      <div className="p-4 space-y-5">
        {/* Monthly Summary Card + 3 Quick Actions */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F766E] via-[#0D655E] to-[#115E59] text-white p-5 shadow-md shadow-[#0F766E]/20">
          <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10 blur-xl" />
          <div className="flex items-center justify-between text-xs text-white/85">
            <span className="font-medium">This Month</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs font-semibold">
              Zero-fee MoMo active
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white/75">
                Total Sent
              </p>
              <p className="font-display text-xl sm:text-2xl font-extrabold mt-0.5 truncate">
                GH₵ {totalSent.toFixed(2)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white/75">
                Total Received
              </p>
              <p className="font-display text-xl sm:text-2xl font-extrabold mt-0.5 truncate">
                GH₵ {totalReceived.toFixed(2)}
              </p>
            </div>
          </div>

          {/* 3 Quick Actions */}
          <div className="mt-4 pt-3 border-t border-white/15 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={isOffline}
              onClick={() => onOpenAction?.('send')}
              className="min-h-[48px] rounded-xl bg-white text-[#0F766E] disabled:bg-white/60 disabled:text-gray-500 font-semibold text-xs flex flex-col items-center justify-center gap-1 hover:bg-[#F0FDFA] cursor-pointer disabled:cursor-not-allowed"
            >
              <Send size={16} />
              <span>{isOffline ? 'Offline' : 'Send'}</span>
            </button>
            <button
              type="button"
              disabled={isOffline}
              onClick={() => onOpenAction?.('request')}
              className="min-h-[48px] rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-50 text-white font-semibold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowDownLeft size={16} />
              <span>Request</span>
            </button>
            <button
              type="button"
              disabled={isOffline}
              onClick={() => onOpenAction?.('qr')}
              className="min-h-[48px] rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-50 text-white font-semibold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <QrCode size={16} />
              <span>Scan QR</span>
            </button>
          </div>
        </div>

        {/* Linked Wallets Strip */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Linked Wallets
            </h2>
            <button
              type="button"
              onClick={onLinkRail}
              className="text-xs font-semibold text-[#0F766E] flex items-center gap-0.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Wallet</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {rails.map((rail) => (
              <div
                key={rail.id}
                className={`shrink-0 w-36 p-3 rounded-xl border ${
                  rail.linked
                    ? 'bg-white border-gray-200'
                    : 'bg-gray-50 border-dashed border-gray-300 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold"
                    style={{
                      backgroundColor: rail.bgLight,
                      color: rail.textDark,
                    }}
                  >
                    <Wallet size={14} />
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      rail.linked
                        ? 'bg-[#ECFDF5] text-[#047857]'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {rail.linked ? 'Linked' : 'Not linked'}
                  </span>
                </div>
                <p className="mt-2 text-xs font-bold text-[#111827]">{rail.name}</p>
                <p className="text-[11px] text-[#6B7280]">
                  {rail.linked ? rail.accountMask : 'Tap + Add'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Recent Transactions
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-3">
            {TX_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                  filter === f
                    ? 'bg-[#111827] text-white'
                    : 'bg-white text-[#4B5563] border border-gray-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
            {filteredTx.map((tx) => {
              const isCompleted = tx.status === 'completed';
              const isPending = tx.status === 'pending';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full min-h-[64px] px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-[#F8F9FA] text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? 'bg-[#ECFDF5] text-[#10B981]'
                          : isPending
                          ? 'bg-[#FEF3C7] text-[#F59E0B]'
                          : 'bg-[#FEE2E2] text-[#EF4444]'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={18} />
                      ) : isPending ? (
                        <Clock size={18} />
                      ) : (
                        <AlertCircle size={18} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] truncate">
                        {tx.counterparty}
                      </p>
                      <p className="text-[11px] text-[#6B7280] truncate">
                        {tx.rail} • {tx.timestamp}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <p
                        className={`text-sm font-bold ${
                          tx.type === 'received'
                            ? 'text-[#10B981]'
                            : 'text-[#111827]'
                        }`}
                      >
                        {tx.type === 'received' ? '+' : '-'}GH₵{' '}
                        {tx.amount.toFixed(2)}
                      </p>
                      <p
                        className={`text-[10px] font-semibold capitalize ${
                          isCompleted
                            ? 'text-[#047857]'
                            : isPending
                            ? 'text-[#B45309]'
                            : 'text-[#DC2626]'
                        }`}
                      >
                        {tx.status === 'completed'
                          ? 'Paid & Confirmed'
                          : tx.status === 'pending'
                          ? 'Waiting for PIN'
                          : 'Failed'}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-gray-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
