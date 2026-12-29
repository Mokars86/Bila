import React, { useState } from 'react';
import { X, Loader2, CheckCircle2, Globe } from 'lucide-react';
import { SecurityTrustPill, BilaPhoneBadge } from './Common';

export default function PaymentSheet({
  chat,
  rails,
  initialAmount,
  initialNote,
  onClose,
  onPaymentConfirmed,
}) {
  const [amountStr, setAmountStr] = useState(
    initialAmount ? String(initialAmount) : '350'
  );
  const [note, setNote] = useState(initialNote || '');
  const [selectedRailId, setSelectedRailId] = useState(
    rails.find((r) => r.linked)?.id || 'mtn'
  );
  const [status, setStatus] = useState('idle'); // 'idle' | 'pending' | 'success'

  const amount = Math.max(0, parseFloat(amountStr) || 0);
  const selectedRail = rails.find((r) => r.id === selectedRailId) || rails[0];
  const fee = 0;
  const total = amount + fee;

  const handleConfirm = () => {
    if (amount <= 0 || status !== 'idle') return;
    setStatus('pending');
    // Simulate waiting for user's MoMo PIN prompt + backend webhook confirmation
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onPaymentConfirmed({
          amount,
          fee,
          note: note.trim() || `Payment to ${chat.name}`,
          rail: selectedRail.name,
        });
      }, 900);
    }, 1800);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div
        className="flex-1"
        onClick={status === 'idle' ? onClose : undefined}
      />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        {/* Drag Handle */}
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        {status === 'idle' ? (
          <>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Send Payment
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
                aria-label="Close payment sheet"
              >
                <X size={18} />
              </button>
            </div>

            {/* Resolved Recipient Banner (Anti-Fraud) */}
            <div className="mt-3 p-3 rounded-2xl bg-[#F8F9FA] border border-gray-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6B7280]">Paying</p>
                <p className="text-xs font-extrabold text-[#111827] truncate">
                  {chat.resolvedName} ({chat.rail.split(' ')[0]} {chat.accountMask})
                </p>
                <div className="mt-0.5 text-[11px] text-[#4B5563]">
                  <BilaPhoneBadge phone={chat.phone} isBilaUser={!chat.isGroup} compact />
                </div>
              </div>
              <SecurityTrustPill label="Name matched" />
            </div>

            {/* Large Amount Input */}
            <div className="mt-4 text-center">
              <div className="inline-flex items-baseline justify-center gap-1.5">
                <span className="font-display text-2xl font-bold text-[#6B7280]">
                  GH₵
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-36 sm:w-44 text-center font-display text-3xl sm:text-4xl font-extrabold text-[#111827] bg-transparent focus:outline-none border-b-2 border-gray-200 focus:border-[#0F766E] pb-1"
                  placeholder="0.00"
                />
              </div>

              {/* Cross-border FX Corridor Preview */}
              {chat.country === 'NG' && amount > 0 && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#0F766E]/20 text-xs font-semibold text-[#0F766E]">
                  <Globe size={13} />
                  <span>
                    GHS → NGN · Live Rate: ₦{(amount * (chat.fxRate || 104.5)).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Optional Note */}
            <div className="mt-4">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add note (e.g., Red sneakers, size 42)"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FA] border border-gray-200 text-sm text-[#111827] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            {/* Payment Rail Selector */}
            <div className="mt-4">
              <p className="text-xs font-bold text-[#374151] mb-2">
                Pay with
              </p>
              <div className="grid grid-cols-2 gap-2">
                {rails.map((rail) => {
                  const selected = rail.id === selectedRailId;
                  return (
                    <button
                      key={rail.id}
                      type="button"
                      onClick={() => setSelectedRailId(rail.id)}
                      className={`min-h-[48px] px-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition ${
                        selected
                          ? 'bg-[#F0FDFA] border-[#0F766E] ring-1 ring-[#0F766E]'
                          : 'bg-white border-gray-200 hover:bg-[#F8F9FA]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-[#111827]">{rail.name}</p>
                        <p className="text-[10px] text-[#6B7280]">
                          {rail.linked ? rail.accountMask : 'Instant prompt'}
                        </p>
                      </div>
                      <span
                        className="w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center"
                        style={{
                          borderColor: selected ? '#0F766E' : '#D1D5DB',
                        }}
                      >
                        {selected && (
                          <span className="w-2 h-2 rounded-full bg-[#0F766E]" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transparent Fee Breakdown */}
            <div className="mt-4 py-2.5 px-3 rounded-xl bg-[#F8F9FA] text-center text-xs font-medium text-[#4B5563]">
              Amount: <strong className="text-[#111827]">GH₵ {amount.toFixed(2)}</strong> • Fee:{' '}
              <strong className="text-[#10B981]">GH₵ {fee.toFixed(2)}</strong> • Total:{' '}
              <strong className="text-[#111827]">GH₵ {total.toFixed(2)}</strong>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              disabled={amount <= 0}
              onClick={handleConfirm}
              className="mt-4 w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 text-white font-semibold text-base shadow-sm transition cursor-pointer"
            >
              Confirm &amp; Pay GH₵ {total.toFixed(2)}
            </button>
          </>
        ) : status === 'pending' ? (
          <div className="py-10 px-4 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#FEF3C7] text-[#F59E0B] flex items-center justify-center mx-auto">
              <Loader2 size={32} className="animate-spin" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
              Waiting for PIN approval
            </h3>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Check your phone to enter your {selectedRail.name} PIN to approve{' '}
              <strong>GH₵ {total.toFixed(2)}</strong>.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-semibold">
              <span>Paying {chat.resolvedName}</span>
            </div>
          </div>
        ) : (
          <div className="py-10 px-4 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
              Paid &amp; Confirmed
            </h3>
            <p className="mt-1 text-sm text-[#4B5563]">
              GH₵ {total.toFixed(2)} sent to {chat.name}. Official receipt added to chat.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
