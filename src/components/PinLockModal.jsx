import React, { useState } from 'react';
import { Lock, Delete, X, ShieldCheck } from 'lucide-react';

export default function PinLockModal({
  expectedPin = '1234',
  title = 'Enter Bila Security PIN',
  subtitle = 'Required to access Pay Hub',
  onUnlock,
  onCancel,
}) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (d) => {
    if (digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    setError('');

        if (next.length === 4) {
      if (next === expectedPin) {
        setTimeout(() => onUnlock(), 150);
      } else {
        setTimeout(() => {
          setError('Incorrect PIN. Please try again.');
          setDigits('');
        }, 180);
      }
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-between bg-white px-6 py-8 animate-fade-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
          <ShieldCheck size={15} />
          Bila Security
        </span>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Cancel PIN entry"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Prompt & Dots */}
      <div className="flex flex-col items-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center mb-4">
          <Lock size={26} />
        </div>
        <h2 className="font-display text-xl font-extrabold text-[#111827]">
          {title}
        </h2>
        <p className="mt-1 text-xs text-[#6B7280]">{subtitle}</p>

        {/* 4-Dot Indicator */}
        <div className="mt-6 flex items-center gap-4">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all ${
                  filled
                    ? 'bg-[#0F766E] scale-110'
                    : 'bg-gray-200 border border-gray-300'
                }`}
              />
            );
          })}
        </div>

        <p
          className={`mt-3 text-xs font-semibold min-h-[18px] ${
            error ? 'text-[#EF4444]' : 'text-[#6B7280]'
          }`}
        >
          {error || 'Enter your 4-digit security PIN'}
        </p>
      </div>

      {/* Numeric Keypad */}
      <div className="w-full max-w-[280px] mx-auto grid grid-cols-3 gap-3 pb-[env(safe-area-inset-bottom)]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleDigit(num)}
            className="h-14 rounded-2xl bg-[#F8F9FA] hover:bg-gray-100 active:bg-[#F0FDFA] text-xl font-display font-bold text-[#111827] flex items-center justify-center cursor-pointer transition"
          >
            {num}
          </button>
        ))}
        <div />
        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="h-14 rounded-2xl bg-[#F8F9FA] hover:bg-gray-100 active:bg-[#F0FDFA] text-xl font-display font-bold text-[#111827] flex items-center justify-center cursor-pointer transition"
        >
          0
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          className="h-14 rounded-2xl bg-white hover:bg-gray-100 text-[#374151] flex items-center justify-center cursor-pointer transition"
          aria-label="Backspace"
        >
          <Delete size={22} />
        </button>
      </div>
    </div>
  );
}
