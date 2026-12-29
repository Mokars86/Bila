import React, { useState } from 'react';
import {
  Search,
  MessageSquarePlus,
  Send,
  Plus,
  X,
  Users,
  CheckCircle2,
  Clock,
  Pin,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaLogo, BilaPhoneBadge } from './Common';

const FILTERS = ['All', 'Unread', 'Unpaid Requests', 'Groups'];

export default function ChatsTab({
  chats,
  onOpenChat,
  onTogglePinChat,
  onQuickSendMoney,
  onCreateGroup,
  onNewChat,
}) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [fabMenuOpen, setFabMenuOpen] = useState(false);

  const filteredChats = chats
    .filter((chat) => {
      if (activeFilter === 'Unread' && chat.unreadCount === 0) return false;
      if (activeFilter === 'Unpaid Requests' && chat.paymentStatus !== 'pending') return false;
      if (activeFilter === 'Groups' && !chat.isGroup) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const lastMsg = chat.messages[chat.messages.length - 1];
        const previewText = lastMsg?.text || lastMsg?.title || '';
        return (
          chat.name.toLowerCase().includes(q) ||
          previewText.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

  const getLastMessagePreview = (chat) => {
    const last = chat.messages[chat.messages.length - 1];
    if (!last) return 'No messages yet';
    if (last.type === 'product') return `Product: ${last.title}`;
    if (last.type === 'request') return `Payment Request: ${last.title}`;
    if (last.type === 'receipt') return `Verified Receipt • ${last.txId}`;
    if (last.type === 'voice') return `🎤 Voice note (${last.durationSec || 8}s)`;
    if (last.type === 'viewOnce') return `① View Once message`;
    return last.sender === 'me' ? `You: ${last.text}` : last.text;
  };

  return (
    <div className="relative h-full flex flex-col bg-white">
      {/* Top App Bar */}
      <header className="px-4 pt-3 pb-2 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between min-h-[48px]">
          <BilaLogo />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#374151] hover:bg-[#F8F9FA] cursor-pointer"
              aria-label="Search chats"
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>
            <button
              type="button"
              onClick={() => onNewChat?.()}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#374151] hover:bg-[#F8F9FA] cursor-pointer"
              aria-label="New 1-on-1 chat"
            >
              <MessageSquarePlus size={20} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="mt-2 pb-1 animate-fade-in">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search people, shops, or messages..."
              autoFocus
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FA] border border-gray-200 text-sm text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
          </div>
        )}

        {/* Quick Filter Pills */}
        <div className="mt-2 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            const unpaidCount =
              filter === 'Unpaid Requests'
                ? chats.filter((c) => c.paymentStatus === 'pending').length
                : 0;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'bg-[#F8F9FA] text-[#4B5563] border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span>{filter}</span>
                {unpaidCount > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {unpaidCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {filteredChats.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-sm font-semibold text-[#374151]">No matching chats</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Try switching filters or clearing your search.
            </p>
          </div>
        ) : (
          filteredChats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => onOpenChat(chat.id)}
              className="w-full min-h-[76px] px-4 py-3 flex items-center gap-3.5 hover:bg-[#F8F9FA] active:bg-gray-100 text-left transition cursor-pointer"
            >
              <Avatar
                initials={chat.avatarInitials}
                color={chat.avatarColor}
                verified={chat.verified}
                image={chat.avatarImage}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-semibold text-[15px] text-[#111827] truncate">
                      {chat.name}
                    </span>
                    {chat.verified && <VerifiedBadge size={15} />}
                    {chat.isGroup && (
                      <Users size={13} className="text-gray-400 shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {chat.pinned && (
                      <Pin
                        size={12}
                        className="text-[#0F766E] fill-[#0F766E]/20"
                        title="Pinned chat"
                      />
                    )}
                    <span
                      className={`text-[11px] ${
                        chat.unreadCount > 0
                          ? 'font-semibold text-[#0F766E]'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {chat.lastTimestamp}
                    </span>
                  </div>
                </div>

                <div className="mt-0.5 text-[11px] text-[#6B7280] flex items-center gap-1.5">
                  <BilaPhoneBadge phone={chat.phone} isBilaUser={!chat.isGroup} compact />
                </div>

                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p className="text-xs text-[#4B5563] truncate">
                    {getLastMessagePreview(chat)}
                  </p>
                  {chat.unreadCount > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#0F766E] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>

                {/* Smart Payment Badge */}
                {chat.paymentStatus !== 'none' && chat.paymentAmount > 0 && (
                  <div className="mt-1.5">
                    {chat.paymentStatus === 'paid' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#047857] text-[11px] font-semibold border border-[#10B981]/20">
                        <CheckCircle2 size={11} />
                        GH₵ {chat.paymentAmount.toFixed(0)} · Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold border border-[#F59E0B]/30">
                        <Clock size={11} />
                        GH₵ {chat.paymentAmount.toFixed(0)} · Pending
                      </span>
                    )}
                  </div>
                )}
              </div>
            </button>
          ))
        )}
      </div>

      {/* Floating Action Button (FAB) */}
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2.5 z-10">
        {fabMenuOpen && (
          <div className="bg-white/95 backdrop-blur-md border border-gray-200/80 rounded-2xl shadow-xl p-2 w-56 animate-fade-in space-y-1">
            <button
              type="button"
              onClick={() => {
                setFabMenuOpen(false);
                onQuickSendMoney();
              }}
              className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
            >
              <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#0F766E] flex items-center justify-center shrink-0">
                <Send size={15} />
              </span>
              <span>Send Money</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFabMenuOpen(false);
                onCreateGroup?.();
              }}
              className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
            >
              <span className="w-8 h-8 rounded-lg bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                <Users size={15} />
              </span>
              <span>Create Group</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFabMenuOpen(false);
                onNewChat?.();
              }}
              className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-[#111827] hover:bg-[#F8F9FA] cursor-pointer transition"
            >
              <span className="w-8 h-8 rounded-lg bg-gray-100 text-[#4B5563] flex items-center justify-center shrink-0">
                <MessageSquarePlus size={15} />
              </span>
              <span>New Chat</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setFabMenuOpen((v) => !v)}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#10B981] via-[#0F766E] to-[#115E59] hover:brightness-105 text-white shadow-lg shadow-[#0F766E]/30 flex items-center justify-center transition active:scale-95 cursor-pointer"
          aria-label="Quick actions"
        >
          {fabMenuOpen ? <X size={24} /> : <Plus size={24} />}
        </button>
      </div>
    </div>
  );
}
