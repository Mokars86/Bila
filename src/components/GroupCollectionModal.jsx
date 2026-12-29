import React, { useState } from 'react';
import { X, Coins, Users, CheckCircle2, Calendar, Repeat } from 'lucide-react';

const FREQUENCIES = ['One-time', 'Daily', 'Weekly', 'Monthly'];

function getDefaultEndDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split('T')[0];
}

export default function GroupCollectionModal({
  groupName,
  onClose,
  onCreateCollection,
}) {
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('100');
  const [frequency, setFrequency] = useState('Weekly');
  const [endDate, setEndDate] = useState(getDefaultEndDate);

  const amount = Math.max(0, parseFloat(amountStr) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;
    onCreateCollection({
      title: title.trim(),
      amount,
      frequency,
      endDate,
      dueNote: `${frequency} • Ends ${endDate}`,
    });
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div className="flex-1" onClick={onClose} />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center">
              <Coins size={18} />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
                Start Group Collection
              </h3>
              <p className="text-[11px] text-[#6B7280] truncate">
                {groupName} • Track who has paid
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
              Collection Purpose
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Stall Clearance, Susu Pool, Lunch Split"
              required
              autoFocus
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Amount Per Member (GH₵)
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

          {/* Collection Frequency */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151] mb-1.5">
              <Repeat size={13} className="text-[#0F766E]" />
              <span>Collection Schedule</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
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

          {/* Collection End Date */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151] mb-1">
              <Calendar size={13} className="text-[#0F766E]" />
              <span>Collection End Date</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/20 flex items-center gap-2 text-xs text-[#115E59]">
            <Users size={15} className="text-[#0F766E] shrink-0" />
            <span>
              All group members will see live progress ({frequency.toLowerCase()}, ends{' '}
              <strong>{endDate}</strong>) and can pay in 1 tap.
            </span>
          </div>

          <button
            type="submit"
            disabled={amount <= 0 || !title.trim()}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 size={16} />
            <span>Launch Collection (GH₵ {amount.toFixed(2)} / member)</span>
          </button>
        </form>
      </div>
    </div>
  );
}
