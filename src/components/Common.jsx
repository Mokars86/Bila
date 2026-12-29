import React from 'react';
import { BadgeCheck, WifiOff, ShieldCheck } from 'lucide-react';

export function VerifiedBadge({ size = 16, className = '' }) {
  return (
    <BadgeCheck
      size={size}
      className={`text-[#0F766E] fill-[#CCFBF1] shrink-0 ${className}`}
      aria-label="KYC Verified Seller"
    />
  );
}

export function OfflineBanner({ isOffline, onToggleOnline }) {
  if (!isOffline) return null;
  return (
    <div className="bg-[#FEF3C7] border-b border-[#F59E0B]/30 px-4 py-2 flex items-center justify-between gap-2 text-xs text-[#92400E] animate-fade-in">
      <div className="flex items-center gap-2 font-medium">
        <WifiOff size={14} className="shrink-0 text-[#D97706]" />
        <span>No internet — showing saved chats &amp; cached receipts</span>
      </div>
      {onToggleOnline && (
        <button
          onClick={onToggleOnline}
          className="text-[11px] font-semibold underline shrink-0 cursor-pointer"
        >
          Reconnect
        </button>
      )}
    </div>
  );
}

export function Avatar({
  initials,
  color = '#0F766E',
  size = 'md',
  verified = false,
  image = null,
}) {
  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'xl'
      ? 'w-18 h-18 text-xl'
      : size === 'lg'
      ? 'w-14 h-14 text-lg'
      : 'w-12 h-12 text-sm';

  return (
    <div className="relative shrink-0">
      {image ? (
        <img
          src={image}
          alt={initials || 'Profile'}
          className={`${dims} rounded-full object-cover shadow-xs border-2 border-white`}
        />
      ) : (
        <div
          className={`${dims} rounded-full flex items-center justify-center font-bold text-white shadow-xs`}
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
      )}
      {verified && (
        <span className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-[1px] shadow-xs">
          <BadgeCheck size={14} className="text-[#0F766E] fill-[#CCFBF1]" />
        </span>
      )}
    </div>
  );
}

export function BilaLogo({ size = 'md', animate = false }) {
  const imgSize = size === 'lg' ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-9 h-9';
  return (
    <div className="inline-flex items-center gap-2">
      <img
        src="/bila-logo.png"
        alt="Bila logo"
        className={`${imgSize} object-contain shrink-0 ${
          animate ? 'animate-splash-logo drop-shadow-md' : ''
        }`}
      />
      {size === 'lg' ? null : (
        <span className="font-display font-bold text-xl tracking-tight text-[#111827]">
          Bila
        </span>
      )}
    </div>
  );
}

export function SecurityTrustPill({ label = 'Name matched' }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] border border-[#10B981]/25">
      <ShieldCheck size={12} />
      {label}
    </span>
  );
}

export function BilaPhoneBadge({
  phone,
  isBilaUser = true,
  compact = false,
  onInvite,
  invited = false,
}) {
  if (!phone) return null;

  return (
    <span className="inline-flex items-center gap-1.5 min-w-0">
      <span className="truncate">{phone}</span>
      {isBilaUser ? (
        <span
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F0FDFA] border border-[#0F766E]/25 shrink-0"
          title="Linked to Bila account"
        >
          <img
            src="/bila-logo.png"
            alt="Bila linked"
            className={compact ? 'w-3 h-3 object-contain' : 'w-3.5 h-3.5 object-contain'}
          />
          {!compact && (
            <span className="text-[10px] font-bold text-[#0F766E] leading-none">
              Bila
            </span>
          )}
        </span>
      ) : onInvite ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInvite();
          }}
          className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 hover:bg-gray-200 text-[10px] font-semibold text-[#4B5563] border border-gray-200 shrink-0 cursor-pointer"
        >
          {invited ? 'Invite sent' : 'Invite to Bila'}
        </button>
      ) : (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-gray-100 text-[10px] font-medium text-[#6B7280] shrink-0">
          Invite to Bila
        </span>
      )}
    </span>
  );
}
