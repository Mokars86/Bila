import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  MessageCircle,
  Send,
  X,
  MapPin,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

export default function MarketPayWarningModal({
  shop,
  amount,
  itemTitle,
  onCancel,
  onChatFirst,
  onConfirmProceed,
}) {
  const [confirmed, setConfirmed] = useState(false);

  if (!shop) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4 animate-fade-in">
      <div className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Amber Warning Header */}
        <div className="bg-[#FEF3C7] border-b border-[#F59E0B]/30 px-4 py-3.5 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/20 text-[#B45309] flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h3 className="font-display text-sm sm:text-base font-extrabold text-[#92400E]">
                Verify Shop Before Paying
              </h3>
              <p className="text-[11px] font-medium text-[#92400E]/85">
                Fraud prevention check
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#92400E] hover:bg-[#F59E0B]/15 cursor-pointer shrink-0"
            aria-label="Close warning"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Shop Identity & Verification Status */}
          <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-gray-200 space-y-2">
            <div className="flex items-center gap-2.5">
              <Avatar
                initials={shop.initials}
                color={shop.color}
                size="sm"
                verified={shop.verified}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-bold text-[#111827] truncate">
                    {shop.name}
                  </p>
                  {shop.verified && <VerifiedBadge size={14} />}
                </div>
                <div className="text-[11px] text-[#6B7280]">
                  <BilaPhoneBadge phone={shop.phone} isBilaUser={true} compact />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200/80 text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#4B5563]">
                <MapPin size={12} className="text-gray-400" />
                {shop.location}
              </span>
              {shop.verified ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                  <ShieldCheck size={13} />
                  KYC Verified Shop
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                  <AlertTriangle size={12} />
                  Not KYC Verified
                </span>
              )}
            </div>
          </div>

          {/* Warning Message */}
          <div className="text-xs text-[#374151] leading-relaxed space-y-1.5">
            <p>
              Before paying{' '}
              <strong className="text-[#111827]">
                GH₵ {Number(amount || 0).toFixed(2)}
              </strong>{' '}
              for <strong className="text-[#111827]">{itemTitle}</strong>:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#4B5563]">
              <li>Confirm that this shop actually exists at {shop.location}.</li>
              <li>Check the resolved Mobile Money account name on the next screen.</li>
              <li>Never send advance payments if you feel pressured or unsure.</li>
            </ul>
          </div>

          {/* Required Verification Checkbox */}
          <label className="p-3 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/25 flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0F766E] rounded cursor-pointer shrink-0"
            />
            <span className="text-xs font-semibold text-[#115E59] leading-snug">
              I have verified that this shop exists and matches the seller I am buying from.
            </span>
          </label>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={!confirmed}
              onClick={onConfirmProceed}
              className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 disabled:text-gray-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed"
            >
              <Send size={15} />
              <span>Proceed to Pay GH₵ {Number(amount || 0).toFixed(2)}</span>
            </button>

            <button
              type="button"
              onClick={onChatFirst}
              className="w-full min-h-[44px] rounded-xl border border-gray-300 bg-white hover:bg-[#F8F9FA] text-[#111827] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageCircle size={15} className="text-[#0F766E]" />
              <span>Chat with Shop First to Verify</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
