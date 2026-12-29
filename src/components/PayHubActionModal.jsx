import React, { useState } from 'react';
import {
  X,
  Send,
  ArrowDownLeft,
  QrCode,
  Search,
  Loader2,
  CheckCircle2,
  ScanLine,
  Share2,
  Smartphone,
} from 'lucide-react';
import {
  Avatar,
  VerifiedBadge,
  BilaPhoneBadge,
  SecurityTrustPill,
} from './Common';

function generateUserQr(seed) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));
  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (
        (r < 8 && c < 8) ||
        (r < 8 && c >= size - 8) ||
        (r >= size - 8 && c < 8) ||
        (r >= 8 && r <= 12 && c >= 8 && c <= 12)
      ) {
        continue;
      }
      hash ^= r * 31 + c * 17;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash & 1) === 1;
    }
  }
  return grid;
}

export default function PayHubActionModal({
  mode: initialMode, // 'send' | 'request' | 'qr'
  user,
  chats,
  rails,
  initialRecipient,
  onClose,
  onCompleteSend,
  onCompleteRequest,
}) {
  const [mode, setMode] = useState(initialMode);
  const [qrTab, setQrTab] = useState('scan'); // 'scan' | 'myqr'
  const [query, setQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState(
    initialRecipient || chats.find((c) => !c.isGroup) || chats[0]
  );
  const [customPhone, setCustomPhone] = useState('');
  const [useCustomPhone, setUseCustomPhone] = useState(false);

  const [amountStr, setAmountStr] = useState('100');
  const [note, setNote] = useState('');
  const [selectedRailId, setSelectedRailId] = useState(
    rails.find((r) => r.linked)?.id || 'mtn'
  );
  const [status, setStatus] = useState('idle'); // 'idle' | 'pending' | 'success'
  const [qrShared, setQrShared] = useState(false);

  const contacts = chats.filter((c) => !c.isGroup);
  const filteredContacts = contacts.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  });

  const amount = Math.max(0, parseFloat(amountStr) || 0);
  const selectedRail = rails.find((r) => r.id === selectedRailId) || rails[0];
  const myQrMatrix = generateUserQr(user.phone || 'bila-user');

  const resolvedRecipientName = useCustomPhone
    ? customPhone.trim()
      ? 'VERIFIED MOMO USER'
      : 'ENTER NUMBER'
    : selectedContact?.resolvedName || selectedContact?.name?.toUpperCase();

  const resolvedPhone = useCustomPhone
    ? customPhone || '+233 ...'
    : selectedContact?.phone;

  const handleSubmitSend = (e) => {
    e.preventDefault();
    if (amount <= 0 || status !== 'idle') return;
    setStatus('pending');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onCompleteSend({
          chatId: useCustomPhone ? null : selectedContact?.id,
          recipientName: useCustomPhone
            ? `MoMo ${customPhone}`
            : selectedContact?.name,
          resolvedName: resolvedRecipientName,
          rail: selectedRail.name,
          amount,
          note: note.trim() || 'Direct transfer via Pay Hub',
        });
      }, 850);
    }, 1500);
  };

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    if (amount <= 0 || status !== 'idle') return;
    setStatus('success');
    setTimeout(() => {
      onCompleteRequest({
        chatId: selectedContact?.id,
        fromName: selectedContact?.name,
        resolvedName: selectedContact?.resolvedName,
        rail: selectedRail.name,
        amount,
        note: note.trim() || 'Payment request',
      });
    }, 850);
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div
        className="flex-1"
        onClick={status === 'idle' ? onClose : undefined}
      />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[92dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        {/* Header + Mode Switcher */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setMode('send');
              }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition ${
                mode === 'send'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-[#6B7280]'
              }`}
            >
              <Send size={12} />
              <span>Send</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setMode('request');
              }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition ${
                mode === 'request'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-[#6B7280]'
              }`}
            >
              <ArrowDownLeft size={12} />
              <span>Request</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setMode('qr');
              }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition ${
                mode === 'qr'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-[#6B7280]'
              }`}
            >
              <QrCode size={12} />
              <span>QR</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* STATUS SCREENS (Pending / Success) */}
        {status === 'pending' ? (
          <div className="py-10 px-4 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#FEF3C7] text-[#F59E0B] flex items-center justify-center mx-auto">
              <Loader2 size={32} className="animate-spin" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
              Waiting for PIN approval
            </h3>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Check your phone to enter your {selectedRail.name} PIN for{' '}
              <strong>GH₵ {amount.toFixed(2)}</strong>.
            </p>
          </div>
        ) : status === 'success' ? (
          <div className="py-10 px-4 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
              {mode === 'request' ? 'Request Sent!' : 'Paid & Confirmed'}
            </h3>
            <p className="mt-1 text-sm text-[#4B5563]">
              {mode === 'request'
                ? `Requested GH₵ ${amount.toFixed(2)} from ${selectedContact?.name}`
                : `GH₵ ${amount.toFixed(2)} sent to ${
                    useCustomPhone ? customPhone : selectedContact?.name
                  }`}
            </p>
          </div>
        ) : mode === 'qr' ? (
          /* SCAN QR / MY QR */
          <div className="mt-4 space-y-4 animate-fade-in">
            <div className="grid grid-cols-2 gap-1.5 bg-[#F8F9FA] p-1 rounded-xl border border-gray-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setQrTab('scan')}
                className={`py-2 rounded-lg cursor-pointer transition ${
                  qrTab === 'scan'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#4B5563]'
                }`}
              >
                Scan QR to Pay
              </button>
              <button
                type="button"
                onClick={() => setQrTab('myqr')}
                className={`py-2 rounded-lg cursor-pointer transition ${
                  qrTab === 'myqr'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#4B5563]'
                }`}
              >
                My Receive QR
              </button>
            </div>

            {qrTab === 'scan' ? (
              <div className="space-y-3">
                <div className="relative h-44 rounded-2xl bg-slate-900 overflow-hidden flex flex-col items-center justify-center text-white p-4">
                  <div className="w-32 h-32 rounded-2xl border-2 border-[#10B981] relative flex items-center justify-center">
                    <ScanLine size={36} className="text-[#34D399] animate-pulse" />
                  </div>
                  <p className="mt-2.5 text-xs text-white/80">
                    Point camera at any Bila Shop or MoMo QR
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                    Tap a QR to Simulate Scan
                  </p>
                  <div className="space-y-1.5">
                    {contacts.slice(0, 3).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedContact(c);
                          setUseCustomPhone(false);
                          setNote(`QR Payment to ${c.name}`);
                          setMode('send');
                        }}
                        className="w-full p-2.5 rounded-xl bg-[#F8F9FA] hover:bg-[#F0FDFA] border border-gray-200 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            initials={c.avatarInitials}
                            color={c.avatarColor}
                            size="sm"
                            verified={c.verified}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#111827] truncate">
                              {c.name}
                            </p>
                            <div className="text-[11px] text-[#6B7280]">
                              <BilaPhoneBadge phone={c.phone} isBilaUser compact />
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white text-[11px] font-semibold shrink-0">
                          Scan
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-3 py-2">
                <div className="mx-auto w-48 h-48 p-3 rounded-2xl bg-white border-2 border-[#0F766E]/25 shadow-sm relative flex items-center justify-center">
                  <svg viewBox="0 0 21 21" className="w-full h-full" shapeRendering="crispEdges">
                    {myQrMatrix.map((row, r) =>
                      row.map((on, c) =>
                        on ? (
                          <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#111827" />
                        ) : null
                      )
                    )}
                  </svg>
                  <div className="absolute w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-1.5">
                    <img src="/bila-logo.png" alt="Bila" className="w-full h-full object-contain" />
                  </div>
                </div>

                <div>
                  <p className="font-display text-base font-bold text-[#111827]">
                    {user.name}
                  </p>
                  <div className="mt-0.5 text-xs text-[#6B7280]">
                    <BilaPhoneBadge phone={user.phone} isBilaUser={true} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setQrShared(true)}
                  className="w-full min-h-[46px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 size={15} />
                  <span>{qrShared ? 'My Bila QR Copied & Ready!' : 'Share My Receive QR'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* SEND OR REQUEST FORM */
          <form
            onSubmit={mode === 'send' ? handleSubmitSend : handleSubmitRequest}
            className="mt-4 space-y-3.5 animate-fade-in"
          >
            {/* Recipient Picker */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#374151]">
                  {mode === 'send' ? 'Send To' : 'Request From'}
                </label>
                {mode === 'send' && (
                  <button
                    type="button"
                    onClick={() => setUseCustomPhone((v) => !v)}
                    className="text-[11px] font-semibold text-[#0F766E] flex items-center gap-1 cursor-pointer"
                  >
                    <Smartphone size={12} />
                    <span>
                      {useCustomPhone ? 'Pick Saved Contact' : 'Enter MoMo Number'}
                    </span>
                  </button>
                )}
              </div>

              {useCustomPhone && mode === 'send' ? (
                <input
                  type="tel"
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  placeholder="+233 24 000 0000"
                  required
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search Bila contacts..."
                      className="w-full min-h-[38px] pl-8 pr-3 rounded-xl bg-[#F8F9FA] border border-gray-200 text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
                    />
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {filteredContacts.map((c) => {
                      const active = selectedContact?.id === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedContact(c)}
                          className={`shrink-0 px-2.5 py-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${
                            active
                              ? 'bg-[#F0FDFA] border-[#0F766E] ring-1 ring-[#0F766E]'
                              : 'bg-white border-gray-200'
                          }`}
                        >
                          <Avatar
                            initials={c.avatarInitials}
                            color={c.avatarColor}
                            size="sm"
                            verified={c.verified}
                          />
                          <div className="text-left">
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-[#111827]">
                                {c.name.split(' ')[0]}
                              </span>
                              {c.verified && <VerifiedBadge size={12} />}
                            </div>
                            <p className="text-[10px] text-[#6B7280]">{c.rail}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Resolved Name Anti-Fraud Banner */}
            <div className="p-2.5 rounded-xl bg-[#F8F9FA] border border-gray-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-[#6B7280]">
                  {mode === 'send' ? 'Paying' : 'Requesting from'}
                </p>
                <p className="text-xs font-extrabold text-[#111827] truncate">
                  {resolvedRecipientName} • {resolvedPhone}
                </p>
              </div>
              <SecurityTrustPill label="Name matched" />
            </div>

            {/* Amount Input */}
            <div className="text-center py-1">
              <div className="inline-flex items-baseline justify-center gap-1.5">
                <span className="font-display text-2xl font-bold text-[#6B7280]">
                  GH₵
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-36 text-center font-display text-3xl font-extrabold text-[#111827] bg-transparent focus:outline-none border-b-2 border-gray-200 focus:border-[#0F766E] pb-1"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            {/* Note */}
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                mode === 'send'
                  ? 'Add note (e.g., Delivery fee)'
                  : 'Reason for request (e.g., Lunch split)'
              }
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F8F9FA] border border-gray-200 text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />

            {/* Rail Selector (for Send) */}
            {mode === 'send' && (
              <div className="grid grid-cols-2 gap-2">
                {rails.map((rail) => {
                  const active = rail.id === selectedRailId;
                  return (
                    <button
                      key={rail.id}
                      type="button"
                      onClick={() => setSelectedRailId(rail.id)}
                      className={`min-h-[44px] px-3 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                        active
                          ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                          : 'bg-white border-gray-200 text-[#111827]'
                      }`}
                    >
                      <span className="text-xs font-bold">{rail.name}</span>
                      <span className="text-[10px] text-[#6B7280]">
                        {rail.linked ? rail.accountMask : 'Prompt'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="submit"
              disabled={amount <= 0}
              className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {mode === 'send' ? <Send size={15} /> : <ArrowDownLeft size={16} />}
              <span>
                {mode === 'send'
                  ? `Confirm & Send GH₵ ${amount.toFixed(2)}`
                  : `Send Request for GH₵ ${amount.toFixed(2)}`}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
