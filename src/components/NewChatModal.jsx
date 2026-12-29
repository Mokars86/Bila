import React, { useState } from 'react';
import {
  X,
  Search,
  UserPlus,
  MessageCircle,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

const COUNTRY_CODES = [
  { code: '+233', flag: '🇬🇭', name: 'Ghana' },
  { code: '+234', flag: '🇳🇬', name: 'Nigeria' },
  { code: '+250', flag: '🇷🇼', name: 'Rwanda' },
];

export default function NewChatModal({
  chats,
  marketSellers,
  onClose,
  onStartChatWithExisting,
  onStartChatWithNewNumber,
}) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState(COUNTRY_CODES[0]);
  const [showCountryMenu, setShowCountryMenu] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [contactName, setContactName] = useState('');
  const [showDialPad, setShowDialPad] = useState(false);
  const [invitedPhones, setInvitedPhones] = useState({});

  const bilaContacts = chats.filter((c) => !c.isGroup);
  const nonBilaContacts = marketSellers.filter((s) => !s.isBilaUser);

  const filteredBila = bilaContacts.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  });

  const filteredNonBila = nonBilaContacts.filter((s) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) || s.phone.toLowerCase().includes(q)
    );
  });

  const normalizedInput = phoneInput.replace(/\s+/g, '');
  const matchedExisting = normalizedInput.length >= 6
    ? bilaContacts.find((c) =>
        c.phone.replace(/\s+/g, '').includes(normalizedInput)
      )
    : null;

  const handleConnectNewNumber = (e) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;
    if (matchedExisting) {
      onStartChatWithExisting(matchedExisting.id);
      return;
    }
    const fullPhone = `${country.code} ${phoneInput.trim()}`;
    onStartChatWithNewNumber({
      phone: fullPhone,
      name: contactName.trim() || fullPhone,
    });
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div className="flex-1" onClick={onClose} />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
              New 1-on-1 Chat
            </h3>
            <p className="text-[11px] text-[#6B7280]">
              Connect with any Bila-linked phone number
            </p>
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

        {/* Search Existing Contacts */}
        <div className="mt-3 relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or phone number..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl bg-[#F8F9FA] border border-gray-200 text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        {/* Connect by New Phone Number Toggle / Form */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowDialPad((v) => !v)}
            className="w-full min-h-[48px] px-3.5 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/25 flex items-center justify-between text-left cursor-pointer hover:bg-[#CCFBF1]/40 transition"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                <UserPlus size={17} />
              </span>
              <div>
                <p className="text-xs font-bold text-[#111827]">
                  Connect with New Number
                </p>
                <p className="text-[11px] text-[#0F766E]">
                  Enter a phone number like WhatsApp
                </p>
              </div>
            </div>
            <ChevronDown
              size={16}
              className={`text-[#0F766E] transition-transform ${
                showDialPad ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showDialPad && (
            <form
              onSubmit={handleConnectNewNumber}
              className="mt-2.5 p-3.5 rounded-2xl bg-[#F8F9FA] border border-gray-200 space-y-2.5 animate-fade-in"
            >
              <div className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCountryMenu((v) => !v)}
                  className="min-h-[44px] px-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold text-[#111827] flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <span>{country.flag}</span>
                  <span>{country.code}</span>
                  <ChevronDown size={13} />
                </button>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="24 551 4821"
                  required
                  className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />

                {showCountryMenu && (
                  <div className="absolute left-0 top-12 z-20 w-44 bg-white border border-gray-200 rounded-xl shadow-lg py-1">
                    {COUNTRY_CODES.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCountry(c);
                          setShowCountryMenu(false);
                        }}
                        className="w-full px-3 py-2 flex items-center justify-between text-xs hover:bg-[#F8F9FA] cursor-pointer"
                      >
                        <span>
                          {c.flag} {c.name}
                        </span>
                        <span className="font-bold text-gray-500">{c.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {matchedExisting ? (
                <div className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 size={15} className="text-[#10B981] shrink-0" />
                    <span className="text-xs font-bold text-[#047857] truncate">
                      On Bila: {matchedExisting.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#047857] shrink-0">
                    Linked
                  </span>
                </div>
              ) : (
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Contact name (optional)"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-gray-300 bg-white text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle size={15} />
                <span>
                  {matchedExisting
                    ? `Open Chat with ${matchedExisting.name}`
                    : 'Start 1-on-1 Chat'}
                </span>
              </button>
            </form>
          )}
        </div>

        {/* Contacts on Bila */}
        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
            Contacts on Bila ({filteredBila.length})
          </p>
          <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
            {filteredBila.map((contact) => (
              <button
                key={contact.id}
                type="button"
                onClick={() => onStartChatWithExisting(contact.id)}
                className="w-full min-h-[58px] px-3.5 py-2.5 bg-white hover:bg-[#F8F9FA] flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    initials={contact.avatarInitials}
                    color={contact.avatarColor}
                    size="sm"
                    verified={contact.verified}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-[#111827] truncate">
                        {contact.name}
                      </span>
                      {contact.verified && <VerifiedBadge size={13} />}
                    </div>
                    <div className="text-[11px] text-[#6B7280]">
                      <BilaPhoneBadge phone={contact.phone} isBilaUser compact />
                    </div>
                  </div>
                </div>
                <MessageCircle size={16} className="text-[#0F766E] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Invite to Bila */}
        {filteredNonBila.length > 0 && (
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
              Invite to Bila
            </p>
            <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
              {filteredNonBila.map((contact) => (
                <div
                  key={contact.id}
                  className="px-3.5 py-2.5 bg-white flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      initials={contact.initials}
                      color={contact.color}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {contact.name}
                      </p>
                      <p className="text-[11px] text-[#6B7280] truncate">
                        {contact.phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setInvitedPhones((p) => ({ ...p, [contact.id]: true }))
                    }
                    className="px-3 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-gray-100 border border-gray-200 text-[11px] font-semibold text-[#374151] cursor-pointer shrink-0"
                  >
                    {invitedPhones[contact.id] ? 'Invite Sent ✓' : 'Invite'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
