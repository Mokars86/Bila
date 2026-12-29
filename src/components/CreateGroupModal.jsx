import React, { useState } from 'react';
import { X, Users, Search, CheckCircle2, Coins, Wallet } from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

const GROUP_WALLETS = ['MTN MoMo', 'Telecel Cash', 'AT Money', 'Sao Pay'];

export default function CreateGroupModal({
  initialContact,
  allChats,
  onClose,
  onCreateGroup,
}) {
  const [groupName, setGroupName] = useState(
    `${initialContact.name.split(' ')[0]} & Group`
  );
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [groupRail, setGroupRail] = useState('MTN MoMo');
  const [addPaymentPool, setAddPaymentPool] = useState(false);
  const [poolAmount, setPoolAmount] = useState('120');
  const [poolFrequency, setPoolFrequency] = useState('Weekly');
  const [poolEndDate, setPoolEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  const availableContacts = allChats.filter(
    (c) => !c.isGroup && c.id !== initialContact.id
  );

  const filteredContacts = availableContacts.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const toggleMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const addedMembers = availableContacts.filter((c) =>
      selectedIds.includes(c.id)
    );
    const amount = addPaymentPool ? Math.max(0, parseFloat(poolAmount) || 0) : 0;
    onCreateGroup({
      name: groupName.trim() || `${initialContact.name.split(' ')[0]} Group`,
      members: [initialContact, ...addedMembers],
      rail: groupRail,
      requestAmount: amount,
      frequency: poolFrequency,
      endDate: poolEndDate,
    });
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div className="flex-1" onClick={onClose} />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center">
              <Users size={18} />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
                New Group Chat
              </h3>
              <p className="text-[11px] text-[#6B7280]">
                Starts a fresh group • 1-on-1 history stays private
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Group Name */}
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Group Name
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g., Makola Order Split"
              required
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          {/* Pre-selected 1-on-1 Contact */}
          <div>
            <p className="text-xs font-semibold text-[#374151] mb-1.5">
              Members ({1 + selectedIds.length + 1} including you)
            </p>
            <div className="p-2.5 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/25 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar
                  initials={initialContact.avatarInitials}
                  color={initialContact.avatarColor}
                  size="sm"
                  verified={initialContact.verified}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-[#111827] truncate">
                      {initialContact.name}
                    </span>
                    {initialContact.verified && <VerifiedBadge size={13} />}
                  </div>
                  <div className="text-[11px] text-[#4B5563]">
                    <BilaPhoneBadge phone={initialContact.phone} isBilaUser compact />
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#0F766E] border border-[#0F766E]/20 shrink-0">
                In this chat
              </span>
            </div>
          </div>

          {/* Search & Add Other Contacts */}
          <div>
            <div className="relative mb-2">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Add Bila contacts to group..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-[#F8F9FA] border border-gray-200 text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div className="max-h-40 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-xl">
              {filteredContacts.map((contact) => {
                const selected = selectedIds.includes(contact.id);
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => toggleMember(contact.id)}
                    className={`w-full min-h-[52px] px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer transition ${
                      selected ? 'bg-[#F0FDFA]/60' : 'bg-white hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        initials={contact.avatarInitials}
                        color={contact.avatarColor}
                        size="sm"
                        verified={contact.verified}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-semibold text-[#111827] truncate">
                            {contact.name}
                          </span>
                          {contact.verified && <VerifiedBadge size={13} />}
                        </div>
                        <div className="text-[11px] text-[#6B7280]">
                          <BilaPhoneBadge phone={contact.phone} isBilaUser compact />
                        </div>
                      </div>
                    </div>

                    {selected ? (
                      <CheckCircle2 size={18} className="text-[#0F766E] shrink-0" />
                    ) : (
                      <span className="w-4.5 h-4.5 rounded-full border-2 border-gray-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group Payment Wallet Selector */}
          <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={15} className="text-[#0F766E]" />
              <p className="text-xs font-bold text-[#111827]">
                Group Payment Wallet
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {GROUP_WALLETS.map((w) => {
                const active = groupRail === w;
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setGroupRail(w)}
                    className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer transition ${
                      active
                        ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                        : 'bg-white border-gray-200 text-[#374151]'
                    }`}
                  >
                    <span>{w}</span>
                    {active && <CheckCircle2 size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Group Payment Request / Contribution */}
          <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-gray-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Coins size={16} className="text-[#0F766E]" />
                <div>
                  <p className="text-xs font-bold text-[#111827]">
                    Add Group Payment Request
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    Optional contribution or bill split
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddPaymentPool((v) => !v)}
                className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                  addPaymentPool ? 'bg-[#0F766E]' : 'bg-gray-300'
                }`}
                aria-label="Toggle group payment request"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    addPaymentPool ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {addPaymentPool && (
              <div className="mt-2.5 pt-2.5 border-t border-gray-200 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#6B7280]">GH₵</span>
                  <input
                    type="number"
                    step="0.01"
                    value={poolAmount}
                    onChange={(e) => setPoolAmount(e.target.value)}
                    placeholder="120.00"
                    className="flex-1 min-h-[40px] px-3 rounded-xl border border-gray-300 bg-white text-sm font-bold text-[#111827] focus:outline-none focus:border-[#0F766E]"
                  />
                  <span className="text-[11px] text-[#6B7280] shrink-0">
                    per member
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1">
                  {['One-time', 'Daily', 'Weekly', 'Monthly'].map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setPoolFrequency(freq)}
                      className={`py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        poolFrequency === freq
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-[#4B5563] border-gray-200'
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#4B5563] shrink-0">
                    End Date:
                  </span>
                  <input
                    type="date"
                    value={poolEndDate}
                    onChange={(e) => setPoolEndDate(e.target.value)}
                    className="flex-1 min-h-[36px] px-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium text-[#111827]"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Users size={16} />
            <span>Create Group ({selectedIds.length + 2} people)</span>
          </button>
        </form>
      </div>
    </div>
  );
}
