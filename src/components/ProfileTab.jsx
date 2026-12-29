import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  WifiOff,
  HelpCircle,
  Wallet,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Store,
  Camera,
  Pencil,
  Check,
  QrCode,
  Share2,
  Fingerprint,
  Bell,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

export default function ProfileTab({
  user,
  rails,
  appPin = '1234',
  pinLockEnabled,
  onTogglePinLock,
  onChangePin,
  onUpdateUser,
  onToggleRail,
  isOffline,
  onToggleOffline,
  onOpenCreateShop,
  onOpenMyQr,
  onResetOnboarding,
}) {
  const [biometricLock, setBiometricLock] = useState(true);
  const [txAlerts, setTxAlerts] = useState(true);
  const [supportOpen, setSupportOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(user.name);
  const [sharedToast, setSharedToast] = useState(false);
  const [changePinOpen, setChangePinOpen] = useState(false);
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinMsg, setPinMsg] = useState('');

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateUser?.({ avatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveName = (e) => {
    e?.preventDefault();
    const cleaned = draftName.trim();
    if (cleaned) {
      onUpdateUser?.({ name: cleaned });
    }
    setEditingName(false);
  };

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-y-auto">
      <header className="px-4 pt-4 pb-3 bg-white/95 backdrop-blur-sm border-b border-gray-100 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-[#111827]">Profile</h1>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold border border-[#10B981]/20">
          <ShieldCheck size={12} />
          Tier 2 KYC
        </span>
      </header>

      <div className="p-4 space-y-4 pb-8">
        {/* Modern Profile Hero Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F766E] via-[#0D655E] to-[#115E59] text-white p-5 shadow-md shadow-[#0F766E]/20">
          <div className="pointer-events-none absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-xl" />

          <div className="flex items-center gap-4">
            {/* Avatar with Camera Upload Badge */}
            <div className="relative shrink-0">
              <Avatar
                initials={initials || 'AS'}
                color="#14B8A6"
                size="xl"
                image={user.avatar}
              />
              <label
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-[#0F766E] shadow-md flex items-center justify-center cursor-pointer hover:scale-105 transition"
                title="Change profile picture"
                aria-label="Upload profile picture"
              >
                <Camera size={14} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex-1 min-w-0">
              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    autoFocus
                    className="min-w-0 flex-1 px-2.5 py-1 rounded-lg bg-white/20 text-white placeholder-white/60 text-sm font-bold focus:outline-none border border-white/30"
                  />
                  <button
                    type="submit"
                    className="w-8 h-8 rounded-lg bg-white text-[#0F766E] flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Save name"
                  >
                    <Check size={15} />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-lg font-extrabold truncate">
                    {user.name}
                  </h2>
                  <VerifiedBadge size={17} className="text-white fill-[#10B981]" />
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(user.name);
                      setEditingName(true);
                    }}
                    className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Edit display name"
                  >
                    <Pencil size={11} />
                  </button>
                </div>
              )}

              <div className="mt-1 text-xs text-white/90">
                <BilaPhoneBadge phone={user.phone} isBilaUser={true} />
              </div>

              {user.avatar && (
                <button
                  type="button"
                  onClick={() => onUpdateUser?.({ avatar: null })}
                  className="mt-1 text-[10px] text-white/75 underline hover:text-white cursor-pointer"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          {/* Account Trust & Limit Strip */}
          <div className="mt-4 pt-3.5 border-t border-white/15 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Daily Limit
              </p>
              <p className="text-xs sm:text-sm font-extrabold mt-0.5">GH₵ 10,000</p>
            </div>
            <div className="border-x border-white/15">
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Linked Rails
              </p>
              <p className="text-xs sm:text-sm font-extrabold mt-0.5">
                {rails.filter((r) => r.linked).length} Active
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Trust Score
              </p>
              <p className="text-xs sm:text-sm font-extrabold mt-0.5 text-[#6EE7B7]">
                99% Verified
              </p>
            </div>
          </div>

          {/* Quick Profile Actions */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenMyQr}
              className="min-h-[42px] rounded-xl bg-white text-[#0F766E] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#F0FDFA] cursor-pointer"
            >
              <QrCode size={15} />
              <span>My Pay QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSharedToast(true);
                setTimeout(() => setSharedToast(false), 2500);
              }}
              className="min-h-[42px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 size={15} />
              <span>{sharedToast ? 'Link Copied ✓' : 'Share Bila ID'}</span>
            </button>
          </div>
        </div>

        {/* Linked Payout Wallets */}
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet size={16} className="text-[#0F766E]" />
              <h3 className="text-sm font-bold text-[#111827]">
                Linked Payout Wallets
              </h3>
            </div>
            <span className="text-[11px] text-[#6B7280]">Tap to toggle</span>
          </div>

          <div className="divide-y divide-gray-100">
            {rails.map((rail) => (
              <button
                key={rail.id}
                type="button"
                onClick={() => onToggleRail(rail.id)}
                className="w-full min-h-[56px] px-4 py-2.5 flex items-center justify-between hover:bg-[#F8F9FA] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold"
                    style={{
                      backgroundColor: rail.bgLight,
                      color: rail.textDark,
                    }}
                  >
                    {rail.shortName.slice(0, 2)}
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-[#111827]">{rail.name}</p>
                    <p className="text-[11px] text-[#6B7280]">
                      {rail.linked ? rail.number || rail.accountMask : 'Not connected'}
                    </p>
                  </div>
                </div>

                {rail.linked ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-xs font-semibold text-[#047857]">
                    <CheckCircle2 size={14} />
                    <span>Active</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#F0FDFA] text-xs font-semibold text-[#0F766E]">
                    + Link
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Security, Alerts & Low-Data UX Controls */}
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs divide-y divide-gray-100 overflow-hidden">
          <div className="min-h-[58px] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-slate-100 text-[#374151] flex items-center justify-center shrink-0">
                <Lock size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#111827]">
                  Security &amp; App PIN Lock
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Require 4-digit PIN before opening Pay Hub
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onTogglePinLock}
              className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
                pinLockEnabled ? 'bg-[#0F766E]' : 'bg-gray-300'
              }`}
              aria-label="Toggle PIN lock"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  pinLockEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Change 4-Digit PIN */}
          <div className="px-4 py-2.5 bg-[#F8FAFC]/70">
            <button
              type="button"
              onClick={() => {
                setChangePinOpen((v) => !v);
                setPinMsg('');
              }}
              className="w-full flex items-center justify-between text-xs font-semibold text-[#0F766E] cursor-pointer"
            >
              <span>Change 4-Digit Security PIN</span>
              <ChevronRight
                size={15}
                className={`transition-transform ${changePinOpen ? 'rotate-90' : ''}`}
              />
            </button>

            {changePinOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (currentPinInput !== appPin) {
                    setPinMsg('Current PIN does not match.');
                    return;
                  }
                  if (newPinInput.length !== 4) {
                    setPinMsg('New PIN must be 4 digits.');
                    return;
                  }
                  onChangePin?.(newPinInput);
                  setCurrentPinInput('');
                  setNewPinInput('');
                  setPinMsg('PIN updated ✓');
                }}
                className="mt-2.5 space-y-2 animate-fade-in"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={currentPinInput}
                    onChange={(e) =>
                      setCurrentPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="Current PIN"
                    className="min-h-[38px] px-3 rounded-xl border border-gray-300 bg-white text-xs font-bold text-[#111827] focus:outline-none focus:border-[#0F766E]"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPinInput}
                    onChange={(e) =>
                      setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="New 4-digit PIN"
                    className="min-h-[38px] px-3 rounded-xl border border-gray-300 bg-white text-xs font-bold text-[#111827] focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-semibold ${
                      pinMsg.includes('✓') ? 'text-[#047857]' : 'text-[#EF4444]'
                    }`}
                  >
                    {pinMsg}
                  </span>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                  >
                    Update PIN
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="min-h-[58px] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                <Fingerprint size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#111827]">
                  Biometric Unlock
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Use Face ID / Fingerprint for fast MoMo approval
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBiometricLock((v) => !v)}
              className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
                biometricLock ? 'bg-[#0F766E]' : 'bg-gray-300'
              }`}
              aria-label="Toggle Biometric unlock"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  biometricLock ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="min-h-[58px] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Bell size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#111827]">
                  Instant Payment Alerts
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Push &amp; SMS alerts for every verified receipt
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTxAlerts((v) => !v)}
              className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
                txAlerts ? 'bg-[#0F766E]' : 'bg-gray-300'
              }`}
              aria-label="Toggle Instant Payment Alerts"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  txAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="min-h-[58px] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                <WifiOff size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#111827]">
                  Simulate Offline / Low-Data Mode
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Test cached chats &amp; offline receipt access
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleOffline}
              className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
                isOffline ? 'bg-[#F59E0B]' : 'bg-gray-300'
              }`}
              aria-label="Toggle Offline Mode"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  isOffline ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCreateShop}
            className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between hover:bg-[#F8F9FA] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                <Store size={17} />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-[#111827]">
                  Sell on Bila Market
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Open a shop &amp; list products with MoMo checkout
                </p>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </button>

          <button
            type="button"
            onClick={() => setSupportOpen((v) => !v)}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between hover:bg-[#F8F9FA] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-slate-100 text-[#374151] flex items-center justify-center shrink-0">
                <HelpCircle size={17} />
              </span>
              <span className="text-sm font-semibold text-[#111827]">
                Help &amp; Dispute Support
              </span>
            </div>
            <ChevronRight
              size={16}
              className={`text-gray-400 transition-transform ${
                supportOpen ? 'rotate-90' : ''
              }`}
            />
          </button>

          {supportOpen && (
            <div className="px-4 py-3 bg-[#F8F9FA] text-xs text-[#4B5563] space-y-1 animate-fade-in">
              <p className="font-bold text-[#111827]">Bila 24/7 Trust &amp; Support</p>
              <p>Email: support@bila.app • Accra Desk: +233 30 200 4821</p>
              <p className="text-[11px] text-[#0F766E] font-medium">
                All verified receipts are cached offline for instant proof of payment.
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onResetOnboarding}
          className="w-full min-h-[48px] rounded-2xl border border-gray-200 bg-white text-sm font-semibold text-[#EF4444] flex items-center justify-center gap-2 hover:bg-red-50 cursor-pointer shadow-2xs"
        >
          <LogOut size={16} />
          <span>Replay Onboarding Flow</span>
        </button>
      </div>
    </div>
  );
}
