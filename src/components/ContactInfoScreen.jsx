import React, { useState } from 'react';
import {
  ArrowLeft,
  Phone,
  Search,
  Users,
  Timer,
  BellOff,
  Ban,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
  Wallet,
  ShieldCheck,
  Pin,
  Camera,
  Pencil,
  Check,
  UserPlus,
  Link2,
  Copy,
  RefreshCw,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

const DISAPPEARING_OPTIONS = ['Off', '24 hours', '7 days', '90 days'];
const GROUP_COLORS = ['#0369A1', '#0F766E', '#7C3AED', '#B45309', '#BE123C'];

export default function ContactInfoScreen({
  chat,
  allChats = [],
  onBack,
  onPay,
  onSearchInChat,
  onCreateGroup,
  onSetDisappearing,
  onTogglePin,
  onUpdateGroupInfo,
  onViewReceipt,
  isOffline,
}) {
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [showTimerPicker, setShowTimerPicker] = useState(false);
  const [reportNotice, setReportNotice] = useState(false);

  const [editingGroup, setEditingGroup] = useState(false);
  const [draftName, setDraftName] = useState(chat.name);
  const [draftDesc, setDraftDesc] = useState(
    chat.description || 'Verified Bila trader & payment group'
  );
  const [walletPickerOpen, setWalletPickerOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [inviteLinkOpen, setInviteLinkOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState(() => chat.id.slice(0, 8));
  const [linkCopied, setLinkCopied] = useState(false);

  const defaultParticipants = [
    { id: 'me', name: 'You (Ama Serwaa)', role: 'Admin', initials: 'AS', color: '#0F766E' },
    { id: 'kwame-elec', name: 'Kwame Electronics', role: 'Verified Seller', initials: 'KE', color: '#0369A1' },
    { id: 'adwoa-fabrics', name: 'Adwoa Fabrics & Kente', role: 'Member', initials: 'AF', color: '#7C3AED' },
  ];
  const participants = chat.participants || defaultParticipants;
  const availableToAdd = allChats.filter(
    (c) =>
      !c.isGroup &&
      !participants.some((p) => p.id === c.id || p.name === c.name) &&
      (!memberSearch.trim() ||
        c.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        c.phone.toLowerCase().includes(memberSearch.toLowerCase()))
  );
  const inviteUrl = `https://bila.pay/join/${inviteCode}`;

  const handleGroupPhotoPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateGroupInfo?.(chat.id, { avatarImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveGroupInfo = (e) => {
    e?.preventDefault();
    const cleaned = draftName.trim();
    const initials = (cleaned || chat.name)
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    onUpdateGroupInfo?.(chat.id, {
      name: cleaned || chat.name,
      avatarInitials: initials || chat.avatarInitials,
      description: draftDesc.trim(),
    });
    setEditingGroup(false);
  };

  const receipts = chat.messages.filter((m) => m.type === 'receipt');

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#F8F9FA] animate-fade-in">
      {/* Top App Bar */}
      <header className="px-2 py-2 bg-white border-b border-gray-200 flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#F8F9FA] cursor-pointer"
          aria-label="Back to chat"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="font-display text-base font-bold text-[#111827]">
          {chat.isGroup ? 'Group info' : 'Contact info'}
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto pb-[max(2rem,env(safe-area-inset-bottom))] space-y-3">
        {/* Hero Profile Card */}
        <div className="bg-white px-4 sm:px-5 py-5 sm:py-6 flex flex-col items-center text-center border-b border-gray-200">
          <div className="relative">
            <Avatar
              initials={chat.avatarInitials}
              color={chat.avatarColor}
              size="lg"
              verified={chat.verified}
              image={chat.avatarImage}
            />
            {chat.isGroup && (
              <label
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0F766E] text-white shadow-md flex items-center justify-center cursor-pointer hover:scale-105 transition"
                title="Change group icon photo"
                aria-label="Change group icon"
              >
                <Camera size={13} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGroupPhotoPick}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {chat.isGroup && editingGroup ? (
            <form
              onSubmit={handleSaveGroupInfo}
              className="mt-3 w-full max-w-xs space-y-2 animate-fade-in"
            >
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Group name"
                required
                className="w-full min-h-[40px] px-3 rounded-xl border border-gray-300 text-sm font-bold text-center text-[#111827] focus:outline-none focus:border-[#0F766E]"
              />
              <input
                type="text"
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                placeholder="Group description"
                className="w-full min-h-[38px] px-3 rounded-xl border border-gray-300 text-xs text-center text-[#4B5563] focus:outline-none focus:border-[#0F766E]"
              />
              <div className="flex items-center justify-center gap-1.5 py-1">
                {GROUP_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() =>
                      onUpdateGroupInfo?.(chat.id, {
                        avatarColor: col,
                        avatarImage: null,
                      })
                    }
                    className={`w-6 h-6 rounded-full cursor-pointer border-2 ${
                      chat.avatarColor === col && !chat.avatarImage
                        ? 'border-[#111827] scale-110'
                        : 'border-white'
                    }`}
                    style={{ backgroundColor: col }}
                    aria-label="Pick group color"
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingGroup(false)}
                  className="flex-1 min-h-[36px] rounded-xl border border-gray-300 text-xs font-semibold text-[#4B5563] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[36px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check size={14} />
                  <span>Save</span>
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mt-3 flex items-center justify-center gap-1.5">
                <h1 className="font-display text-xl font-extrabold text-[#111827]">
                  {chat.name}
                </h1>
                {chat.verified && <VerifiedBadge size={18} />}
                {chat.isGroup && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(chat.name);
                      setDraftDesc(
                        chat.description || 'Verified Bila trader & payment group'
                      );
                      setEditingGroup(true);
                    }}
                    className="w-7 h-7 rounded-full bg-[#F8F9FA] hover:bg-gray-200 text-[#4B5563] flex items-center justify-center cursor-pointer"
                    title="Edit group info"
                    aria-label="Edit group info"
                  >
                    <Pencil size={13} />
                  </button>
                )}
              </div>

              {chat.isGroup && (
                <p className="mt-1 text-xs text-[#6B7280] max-w-xs">
                  {chat.description || 'Verified Bila trader & payment group'}
                </p>
              )}
            </>
          )}

          <div className="mt-1.5 text-sm text-[#4B5563]">
            <BilaPhoneBadge phone={chat.phone} isBilaUser={!chat.isGroup} />
          </div>

          {chat.verified && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-xs font-semibold text-[#047857]">
              <ShieldCheck size={14} />
              <span>KYC Verified • {chat.resolvedName}</span>
            </div>
          )}

          {/* Quick Actions */}
          <div className="mt-5 w-full grid grid-cols-4 gap-1.5 sm:gap-2">
            <button
              type="button"
              className="min-h-[60px] rounded-2xl bg-[#F8F9FA] hover:bg-gray-100 border border-gray-200/80 flex flex-col items-center justify-center gap-1 text-[#111827] cursor-pointer"
            >
              <Phone size={18} className="text-[#0F766E]" />
              <span className="text-[11px] font-semibold">Call</span>
            </button>

            <button
              type="button"
              disabled={isOffline}
              onClick={() => {
                onBack();
                onPay();
              }}
              className="min-h-[60px] rounded-2xl bg-[#F0FDFA] hover:bg-[#CCFBF1]/60 border border-[#0F766E]/25 flex flex-col items-center justify-center gap-1 text-[#0F766E] disabled:opacity-50 cursor-pointer"
            >
              <span className="font-display font-extrabold text-base leading-none">
                ₵
              </span>
              <span className="text-[11px] font-semibold">Pay</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onBack();
                onSearchInChat();
              }}
              className="min-h-[60px] rounded-2xl bg-[#F8F9FA] hover:bg-gray-100 border border-gray-200/80 flex flex-col items-center justify-center gap-1 text-[#111827] cursor-pointer"
            >
              <Search size={18} className="text-[#0F766E]" />
              <span className="text-[11px] font-semibold">Search</span>
            </button>

            {!chat.isGroup ? (
              <button
                type="button"
                onClick={() => {
                  onBack();
                  onCreateGroup();
                }}
                className="min-h-[60px] rounded-2xl bg-[#F8F9FA] hover:bg-gray-100 border border-gray-200/80 flex flex-col items-center justify-center gap-1 text-[#111827] cursor-pointer"
              >
                <Users size={18} className="text-[#0F766E]" />
                <span className="text-[11px] font-semibold">Group</span>
              </button>
            ) : (
              <div className="min-h-[60px] rounded-2xl bg-[#F8F9FA] border border-gray-200/80 flex flex-col items-center justify-center gap-1 text-[#4B5563]">
                <Users size={18} className="text-[#0F766E]" />
                <span className="text-[11px] font-semibold">Members</span>
              </div>
            )}
          </div>
        </div>

        {/* Linked Payment Rail */}
        <div className="bg-white px-4 py-3.5 border-y border-gray-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                <Wallet size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111827]">
                  {chat.isGroup ? 'Group Payment Wallet' : 'Verified Payout Rail'}
                </p>
                <p className="text-xs text-[#6B7280] truncate">
                  {chat.rail} ({chat.accountMask})
                </p>
              </div>
            </div>

            {chat.isGroup ? (
              <button
                type="button"
                onClick={() => setWalletPickerOpen((v) => !v)}
                className="px-3 py-1.5 rounded-full bg-[#F0FDFA] border border-[#0F766E]/25 text-[11px] font-bold text-[#0F766E] cursor-pointer shrink-0"
              >
                {walletPickerOpen ? 'Done' : 'Change'}
              </button>
            ) : (
              <span className="text-[11px] font-semibold text-[#10B981] shrink-0">
                Name matched
              </span>
            )}
          </div>

          {chat.isGroup && walletPickerOpen && (
            <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-1.5 animate-fade-in">
              {['MTN MoMo', 'Telecel Cash', 'AT Money', 'Sao Pay'].map((w) => {
                const active = chat.rail === w;
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      onUpdateGroupInfo?.(chat.id, { rail: w });
                      setWalletPickerOpen(false);
                    }}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                        : 'bg-[#F8F9FA] border-gray-200 text-[#374151]'
                    }`}
                  >
                    <span>{w}</span>
                    {active && <CheckCircle2 size={13} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Group Members List + Add Member + Invite Link (if Group Chat) */}
        {chat.isGroup && (
          <div className="bg-white border-y border-gray-200 px-4 py-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                Group Participants ({participants.length})
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setInviteLinkOpen((v) => !v);
                    setAddMemberOpen(false);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-gray-200 text-[11px] font-semibold text-[#374151] hover:bg-gray-100 flex items-center gap-1 cursor-pointer"
                >
                  <Link2 size={12} className="text-[#0F766E]" />
                  <span>Invite Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddMemberOpen((v) => !v);
                    setInviteLinkOpen(false);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#F0FDFA] border border-[#0F766E]/25 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/60 flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus size={12} />
                  <span>Add Member</span>
                </button>
              </div>
            </div>

            {/* Shareable Group Invite Link Panel */}
            {inviteLinkOpen && (
              <div className="p-3 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/25 space-y-2.5 animate-fade-in">
                <p className="text-xs font-bold text-[#111827]">
                  Share Group Invite Link
                </p>
                <p className="text-[11px] text-[#4B5563]">
                  Anyone on Bila with this link can join <strong>{chat.name}</strong>.
                </p>
                <div className="px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-mono text-[#0F766E] truncate">
                  {inviteUrl}
                </div>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(inviteUrl).catch(() => {});
                      setLinkCopied(true);
                      setTimeout(() => setLinkCopied(false), 2000);
                    }}
                    className="flex-1 min-w-[140px] min-h-[38px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy size={13} />
                    <span>{linkCopied ? 'Link Copied ✓' : 'Copy Invite Link'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInviteCode(Math.random().toString(36).slice(2, 10));
                      setLinkCopied(false);
                    }}
                    className="min-h-[38px] px-3 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-[#374151] hover:bg-gray-50 flex items-center gap-1 cursor-pointer"
                    title="Reset link"
                  >
                    <RefreshCw size={12} />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            )}

            {/* Add Member Picker */}
            {addMemberOpen && (
              <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-gray-200 space-y-2 animate-fade-in">
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search Bila contacts to add..."
                  className="w-full min-h-[38px] px-3 rounded-xl border border-gray-300 bg-white text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />
                {availableToAdd.length === 0 ? (
                  <p className="text-[11px] text-[#6B7280] text-center py-2">
                    All your Bila contacts are already in this group. Use{' '}
                    <strong>Invite Link</strong> to invite others!
                  </p>
                ) : (
                  <div className="max-h-36 overflow-y-auto divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
                    {availableToAdd.map((c) => (
                      <div
                        key={c.id}
                        className="px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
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
                            <div className="text-[10px] text-[#6B7280]">
                              <BilaPhoneBadge phone={c.phone} isBilaUser compact />
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [
                              ...participants,
                              {
                                id: c.id,
                                name: c.name,
                                role: 'Member',
                                initials: c.avatarInitials,
                                color: c.avatarColor,
                              },
                            ];
                            onUpdateGroupInfo?.(chat.id, {
                              participants: updated,
                              phone: `Group · ${updated.length} members`,
                            });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white text-[11px] font-semibold cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              {participants.map((m) => (
                <div key={m.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar initials={m.initials} color={m.color} size="sm" verified />
                    <span className="text-xs font-semibold text-[#111827] truncate">
                      {m.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F8F9FA] text-[#4B5563] border border-gray-200 shrink-0">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shared Verified Receipts */}
        <div className="bg-white border-y border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Shared Verified Receipts ({receipts.length})
            </p>
          </div>
          {receipts.length === 0 ? (
            <p className="text-xs text-[#6B7280] py-1">
              No completed payments in this chat yet.
            </p>
          ) : (
            <div className="space-y-2">
              {receipts.map((rcpt) => (
                <button
                  key={rcpt.id}
                  type="button"
                  onClick={() =>
                    onViewReceipt({
                      id: rcpt.txId,
                      type: 'sent',
                      counterparty: rcpt.recipient,
                      resolvedName: chat.resolvedName,
                      rail: rcpt.rail,
                      amount: rcpt.amount,
                      fee: 0,
                      status: 'completed',
                      timestamp: rcpt.timestamp,
                      note: 'Verified in-chat payment',
                    })
                  }
                  className="w-full p-2.5 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 flex items-center justify-between text-left cursor-pointer hover:bg-[#D1FAE5]/50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 size={16} className="text-[#10B981] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111827]">
                        GH₵ {rcpt.amount.toFixed(2)} • {rcpt.txId}
                      </p>
                      <p className="text-[11px] text-[#4B5563] truncate">
                        {rcpt.rail} • {rcpt.timestamp}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={15} className="text-[#047857] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Privacy & Chat Settings */}
        <div className="bg-white border-y border-gray-200 divide-y divide-gray-100">
          <div className="px-4 py-3">
            <button
              type="button"
              onClick={() => setShowTimerPicker((v) => !v)}
              className="w-full flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Timer size={18} className="text-[#0F766E]" />
                <div className="text-left">
                  <p className="text-sm font-semibold text-[#111827]">
                    Disappearing Messages
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    {chat.disappearingTimer && chat.disappearingTimer !== 'Off'
                      ? `Active: ${chat.disappearingTimer}`
                      : 'Off'}
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-400" />
            </button>

            {showTimerPicker && (
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {DISAPPEARING_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onSetDisappearing(chat.id, opt);
                      setShowTimerPicker(false);
                    }}
                    className={`py-2 px-1 rounded-xl text-[11px] font-semibold cursor-pointer ${
                      (chat.disappearingTimer || 'Off') === opt
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#F8F9FA] text-[#374151] border border-gray-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Pin size={18} className="text-[#0F766E]" />
              <span className="text-sm font-semibold text-[#111827]">
                Pin Chat to Top
              </span>
            </div>
            <button
              type="button"
              onClick={() => onTogglePin?.(chat.id)}
              className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer ${
                chat.pinned ? 'bg-[#0F766E]' : 'bg-gray-300'
              }`}
              aria-label="Toggle pin chat"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  chat.pinned ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BellOff size={18} className="text-[#4B5563]" />
              <span className="text-sm font-semibold text-[#111827]">
                Mute Notifications
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMuted((v) => !v)}
              className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer ${
                muted ? 'bg-[#0F766E]' : 'bg-gray-300'
              }`}
              aria-label="Toggle mute"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  muted ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Safety Actions */}
        <div className="bg-white border-y border-gray-200 divide-y divide-gray-100">
          <button
            type="button"
            onClick={() => setBlocked((v) => !v)}
            className="w-full min-h-[50px] px-4 py-3 flex items-center gap-3 text-sm font-semibold text-[#EF4444] hover:bg-red-50 cursor-pointer"
          >
            <Ban size={18} />
            <span>
              {blocked
                ? `Unblock ${chat.name}`
                : chat.isGroup
                ? `Exit ${chat.name}`
                : `Block ${chat.name}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setReportNotice(true)}
            className="w-full min-h-[50px] px-4 py-3 flex items-center gap-3 text-sm font-semibold text-[#EF4444] hover:bg-red-50 cursor-pointer"
          >
            <ShieldAlert size={18} />
            <span>
              {reportNotice
                ? 'Report logged — Bila Trust & Safety notified'
                : 'Report Scam / Dispute'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
