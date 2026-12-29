import React, { useState } from 'react';
import { X, RefreshCw, Calendar, Repeat, Trophy, CheckCircle2 } from 'lucide-react';

const FREQUENCIES = ['Daily', 'Weekly', 'Monthly'];

function getDefaultEndDate() {
  const d = new Date();
  d.setDate(d.getDate() + 28);
  return d.toISOString().split('T')[0];
}

export default function SusuModal({
  groupName,
  userName,
  onClose,
  onCreateSusu,
}) {
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('200');
  const [frequency, setFrequency] = useState('Weekly');
  const [endDate, setEndDate] = useState(getDefaultEndDate);

  const amount = Math.max(0, parseFloat(amountStr) || 0);
  const memberCount = 4;
  const potTotal = amount * memberCount;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;
    onCreateSusu({
      title: title.trim(),
      amount,
      frequency,
      endDate,
      members: [
        { name: `${userName} (You)`, turn: 1, paid: false, receivedPayout: false, isMe: true },
        { name: 'Kofi Mensah', turn: 2, paid: true, receivedPayout: false },
        { name: 'Kwame Mensah', turn: 3, paid: false, receivedPayout: false },
        { name: 'Adwoa Boateng', turn: 4, paid: false, receivedPayout: false },
      ],
    });
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div className="flex-1" onClick={onClose} />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#B45309] flex items-center justify-center">
              <RefreshCw size={18} />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
                Start Group Susu
              </h3>
              <p className="text-[11px] text-[#6B7280] truncate">
                {groupName} • Rotating savings pot
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Susu Circle Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Makola Traders Susu, Monthly Savings"
              required
              autoFocus
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Contribution Per Round (GH₵)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#6B7280]">
                GH₵
              </span>
              <input
                type="number"
                step="0.01"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                required
                className="w-full min-h-[46px] pl-12 pr-3.5 rounded-xl border border-gray-300 bg-white text-base font-extrabold text-[#111827] focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          {/* Susu Cycle Frequency */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151] mb-1.5">
              <Repeat size={13} className="text-[#0F766E]" />
              <span>Payout Cycle</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {FREQUENCIES.map((freq) => {
                const active = frequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`min-h-[38px] px-2 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F8FAFC] text-[#4B5563] border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {freq}
                  </button>
                );
              })}
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151] mb-1">
              <Calendar size={13} className="text-[#0F766E]" />
              <span>Cycle End Date</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          {/* Payout Pot Preview */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-[#F0FDFA] border border-amber-200/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-[#B45309] flex items-center justify-center shrink-0">
                <Trophy size={17} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#92400E]">
                  {frequency} Payout Pot ({memberCount} members)
                </p>
                <p className="font-display text-base font-extrabold text-[#111827]">
                  GH₵ {potTotal.toFixed(2)} per turn
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={amount <= 0 || !title.trim()}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 size={16} />
            <span>Start Susu Circle (GH₵ {amount.toFixed(2)}/{frequency.toLowerCase()})</span>
          </button>
        </form>
      </div>
    </div>
  );
}
