import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Phone,
  MoreVertical,
  Plus,
  Mic,
  Send,
  Check,
  CheckCheck,
  CheckCircle2,
  ShieldAlert,
  Image as ImageIcon,
  Camera,
  ShoppingBag,
  MapPin,
  Lock,
  X,
  Users,
  Reply,
  Play,
  Pause,
  Timer,
  Eye,
  EyeOff,
  Search,
  Trash2,
  Coins,
  ChevronDown,
  Bell,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';
import ContactInfoScreen from './ContactInfoScreen';

const REACTION_EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '🙏'];
const DISAPPEARING_OPTIONS = ['Off', '24 hours', '7 days', '90 days'];

function ReadTicks({ status }) {
  if (status === 'read') {
    return <CheckCheck size={14} className="text-[#38BDF8] shrink-0" aria-label="Read" />;
  }
  if (status === 'delivered') {
    return <CheckCheck size={14} className="text-white/75 shrink-0" aria-label="Delivered" />;
  }
  return <Check size={14} className="text-white/75 shrink-0" aria-label="Sent" />;
}

export default function ChatThread({
  chat,
  allChats = [],
  onBack,
  onSendMessage,
  onOpenPaySheet,
  onViewReceipt,
  onCreateGroupFromChat,
  onStartGroupCollection,
  onStartGroupSusu,
  onToggleReaction,
  onSetDisappearing,
  onOpenViewOnce,
  onTogglePinChat,
  onUpdateGroupInfo,
  isOffline,
}) {
  const [draft, setDraft] = useState('');
  const [attachOpen, setAttachOpen] = useState(false);
  const [floatFabOpen, setFloatFabOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [disputeToast, setDisputeToast] = useState(false);
  const [callToast, setCallToast] = useState(false);

  // WhatsApp 1-on-1 interactive states
  const [replyingTo, setReplyingTo] = useState(null);
  const [activeActionMsgId, setActiveActionMsgId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [disappearingMenuOpen, setDisappearingMenuOpen] = useState(false);

  // Voice Note recording & playback states
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [playbackSpeed, setPlaybackSpeed] = useState('1x');

  // View Once reveal modal state
  const [revealedViewOnce, setRevealedViewOnce] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [expandedCollections, setExpandedCollections] = useState({});

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages.length]);

  useEffect(() => {
    if (!isRecording) {
      setRecordSec(0);
      return;
    }
    const iv = setInterval(() => setRecordSec((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [isRecording]);

  useEffect(() => {
    if (!playingVoiceId) return;
    const t = setTimeout(() => setPlayingVoiceId(null), 4000);
    return () => clearTimeout(t);
  }, [playingVoiceId]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(chat.id, {
      id: `m-${Date.now()}`,
      sender: 'me',
      type: 'text',
      text: draft.trim(),
      timestamp: 'Just now',
      replyTo: replyingTo
        ? {
            id: replyingTo.id,
            senderName: replyingTo.sender === 'me' ? 'You' : chat.name,
            snippet:
              replyingTo.text ||
              replyingTo.title ||
              (replyingTo.type === 'voice' ? '🎤 Voice note' : 'Message'),
          }
        : null,
    });
    setDraft('');
    setReplyingTo(null);
  };

  const handleSendVoiceNote = () => {
    const dur = Math.max(2, recordSec);
    setIsRecording(false);
    onSendMessage(chat.id, {
      id: `vn-${Date.now()}`,
      sender: 'me',
      type: 'voice',
      durationSec: dur,
      timestamp: 'Just now',
    });
  };

  const handleSendAttachment = (kind) => {
    setAttachOpen(false);
    if (kind === 'product') {
      onSendMessage(chat.id, {
        id: `m-${Date.now()}`,
        sender: 'me',
        type: 'product',
        title: 'Custom Order Item',
        subtitle: 'Sent from chat • Pay on confirmation',
        amount: 150.0,
        paid: false,
        timestamp: 'Just now',
      });
      return;
    }
    if (kind === 'viewOnce') {
      onSendMessage(chat.id, {
        id: `vo-${Date.now()}`,
        sender: 'me',
        type: 'viewOnce',
        secretText: 'Pickup PIN: 4821 — show at counter only.',
        opened: false,
        timestamp: 'Just now',
      });
      return;
    }
    const labels = {
      gallery: '📷 Sent a photo from Gallery',
      camera: '📸 Sent a camera photo',
      location: '📍 Shared pickup location: Circle, Accra',
    };
    onSendMessage(chat.id, {
      id: `m-${Date.now()}`,
      sender: 'me',
      type: 'text',
      text: labels[kind] || 'Attachment sent',
      timestamp: 'Just now',
    });
  };

  const cycleSpeed = () => {
    setPlaybackSpeed((s) => (s === '1x' ? '1.5x' : s === '1.5x' ? '2x' : '1x'));
  };

  const visibleMessages = chat.messages.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (m.text && m.text.toLowerCase().includes(q)) ||
      (m.title && m.title.toLowerCase().includes(q))
    );
  });

  return (
    <div className="relative h-full flex flex-col bg-gradient-to-b from-[#F2F6F5] to-[#F8FAFC]">
      {/* Chat Header */}
      <header className="relative z-30 px-2 py-2 bg-white/95 backdrop-blur-sm border-b border-gray-200/80 flex items-center justify-between gap-2 shrink-0 shadow-2xs">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#F8F9FA] cursor-pointer shrink-0"
            aria-label="Back to chats"
          >
            <ArrowLeft size={20} />
          </button>

          <button
            type="button"
            onClick={() => setShowContactInfo(true)}
            className="flex items-center gap-1.5 min-w-0 flex-1 text-left rounded-xl py-1 px-1 hover:bg-[#F8F9FA] transition cursor-pointer"
            aria-label={chat.isGroup ? 'Open group info' : 'Open user details'}
          >
            <Avatar
              initials={chat.avatarInitials}
              color={chat.avatarColor}
              size="sm"
              verified={chat.verified}
              image={chat.avatarImage}
            />

            <div className="ml-1 min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <h2 className="font-semibold text-sm text-[#111827] truncate">
                  {chat.name}
                </h2>
                {chat.verified && <VerifiedBadge size={14} />}
                {chat.disappearingTimer && chat.disappearingTimer !== 'Off' && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[10px] font-bold shrink-0"
                    title={`Disappearing messages: ${chat.disappearingTimer}`}
                  >
                    <Timer size={10} />
                    {chat.disappearingTimer}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#6B7280] truncate flex items-center gap-1">
                <BilaPhoneBadge phone={chat.phone} isBilaUser={!chat.isGroup} compact />
                <span className="truncate">• {chat.rail}</span>
              </div>
            </div>
          </button>
        </div>

        <div className="relative flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setCallToast(true);
              setTimeout(() => setCallToast(false), 2600);
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#374151] hover:bg-[#F8F9FA] cursor-pointer"
            aria-label="Call"
          >
            <Phone size={18} />
          </button>
          <button
            type="button"
            onClick={() => {
              setMoreOpen((v) => !v);
              setDisappearingMenuOpen(false);
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#374151] hover:bg-[#F8F9FA] cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical size={18} />
          </button>

          {moreOpen && (
            <div className="absolute right-1 top-11 z-40 w-60 bg-white border border-gray-200 rounded-2xl shadow-xl py-1.5 animate-fade-in">
              {chat.isGroup && onStartGroupCollection && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onStartGroupCollection(chat);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
                >
                  <Coins size={15} className="text-[#0F766E] shrink-0" />
                  <span>Start Group Collection</span>
                </button>
              )}
              {chat.isGroup && onStartGroupSusu && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onStartGroupSusu(chat);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-amber-50 hover:text-[#B45309] cursor-pointer transition"
                >
                  <RefreshCw size={15} className="text-[#B45309] shrink-0" />
                  <span>Start Group Susu</span>
                </button>
              )}
              {!chat.isGroup && onCreateGroupFromChat && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onCreateGroupFromChat(chat);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer"
                >
                  <Users size={15} className="text-[#0F766E]" />
                  <span className="truncate">
                    Create Group with {chat.name.split(' ')[0]}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setSearchOpen((v) => !v);
                }}
                className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F8F9FA] cursor-pointer"
              >
                <Search size={15} className="text-[#4B5563]" />
                <span>Search in Chat</span>
              </button>

              <button
                type="button"
                onClick={() => setDisappearingMenuOpen((v) => !v)}
                className="w-full min-h-[44px] px-3.5 flex items-center justify-between text-xs font-semibold text-[#111827] hover:bg-[#F8F9FA] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Timer size={15} className="text-[#0F766E]" />
                  <span>Disappearing Messages</span>
                </span>
                <span className="text-[11px] font-bold text-[#0F766E]">
                  {chat.disappearingTimer || 'Off'}
                </span>
              </button>

              {disappearingMenuOpen && (
                <div className="mx-2 my-1 p-1.5 rounded-xl bg-[#F8F9FA] grid grid-cols-2 gap-1">
                  {DISAPPEARING_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onSetDisappearing?.(chat.id, opt);
                        setDisappearingMenuOpen(false);
                        setMoreOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        (chat.disappearingTimer || 'Off') === opt
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-white text-[#374151] border border-gray-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              <div className="my-1 border-t border-gray-100" />

              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setDisputeToast(true);
                  setTimeout(() => setDisputeToast(false), 3000);
                }}
                className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-xs font-semibold text-[#EF4444] hover:bg-red-50 cursor-pointer"
              >
                <ShieldAlert size={15} />
                <span>Report Scam / Dispute</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* In-Chat Search Bar */}
      {searchOpen && (
        <div className="px-3 py-2 bg-white border-b border-gray-200 flex items-center gap-2 animate-fade-in">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages in this chat..."
            autoFocus
            className="flex-1 min-w-0 text-xs text-[#111827] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-[#0F766E] cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {callToast && (
        <div className="mx-4 mt-2 px-3 py-2 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 text-xs font-semibold text-[#047857] flex items-center justify-between animate-fade-in">
          <span>Starting Bila voice call with {chat.name}...</span>
          <button onClick={() => setCallToast(false)} className="cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {disputeToast && (
        <div className="mx-4 mt-2 px-3 py-2 rounded-xl bg-[#FEE2E2] border border-[#EF4444]/30 text-xs font-medium text-[#991B1B] flex items-center justify-between animate-fade-in">
          <span>Dispute team notified. Chat &amp; receipt logs preserved.</span>
          <button onClick={() => setDisputeToast(false)} className="cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Message Stream */}
      <div
        className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3"
        onClick={() => {
          if (activeActionMsgId) setActiveActionMsgId(null);
        }}
      >
        {visibleMessages.map((msg) => {
          // System info banner
          if (msg.type === 'system') {
            return (
              <div key={msg.id} className="flex justify-center my-1">
                <span className="px-3 py-1 rounded-full bg-gray-200/80 text-[11px] font-medium text-[#4B5563] text-center">
                  {msg.text}
                </span>
              </div>
            );
          }

          // Verified Receipt Bubble (Anti-Screenshot Locked System Style)
          if (msg.type === 'receipt') {
            return (
              <div key={msg.id} className="flex justify-center my-2">
                <div className="w-full max-w-[300px] rounded-2xl bg-[#ECFDF5] border-2 border-[#10B981]/40 p-3.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-[#047857]">
                      <CheckCircle2 size={14} className="text-[#10B981]" />
                      PAYMENT VERIFIED
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#047857]/80"
                      title="Server-confirmed locked receipt"
                    >
                      <Lock size={10} />
                      Official
                    </span>
                  </div>

                  <p className="mt-2 font-display text-lg font-extrabold text-[#111827]">
                    GH₵ {msg.amount.toFixed(2)}{' '}
                    <span className="text-xs font-medium text-[#374151]">
                      sent to {msg.recipient}
                    </span>
                  </p>

                  <p className="mt-1 text-[11px] font-medium text-[#4B5563]">
                    Via: {msg.rail} • Ref: <span className="font-bold">{msg.txId}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      onViewReceipt({
                        id: msg.txId,
                        type: 'sent',
                        counterparty: msg.recipient,
                        resolvedName: chat.resolvedName,
                        rail: msg.rail,
                        amount: msg.amount,
                        fee: 0,
                        status: 'completed',
                        timestamp: msg.timestamp,
                        note: 'Verified in-chat payment',
                      })
                    }
                    className="mt-3 w-full min-h-[40px] rounded-xl bg-white border border-[#10B981]/30 text-xs font-bold text-[#047857] hover:bg-[#F0FDF4] cursor-pointer"
                  >
                    View Receipt
                  </button>
                </div>
              </div>
            );
          }

          // Live Group Susu Card (Rotating Savings Pot)
          if (msg.type === 'susu') {
            const members = msg.members || [];
            const paidCount = members.filter((m) => m.paid).length;
            const totalCount = Math.max(1, members.length);
            const potTotal = totalCount * msg.amount;
            const collected = paidCount * msg.amount;
            const pct = Math.min(100, Math.round((paidCount / totalCount) * 100));
            const currentTurnMember =
              members.find((m) => m.turn === msg.currentRound) || members[0];
            const isExpanded = !!expandedCollections[msg.id];
            const unpaidNames = members
              .filter((m) => !m.paid && !m.isMe)
              .map((m) => m.name.split(' ')[0]);

            return (
              <div key={msg.id} className="flex justify-center my-2">
                <div className="w-full max-w-[315px] rounded-3xl bg-white border border-amber-300/80 p-4 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#B45309] flex items-center justify-center shrink-0">
                        <RefreshCw size={19} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#B45309]">
                          Group Susu • Round {msg.currentRound || 1} of {totalCount}
                        </p>
                        <h4 className="text-sm font-bold text-[#111827] truncate">
                          {msg.title}
                        </h4>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-[#B45309] text-[11px] font-bold shrink-0">
                      GH₵ {msg.amount.toFixed(0)}/{msg.frequency?.toLowerCase() || 'wk'}
                    </span>
                  </div>

                  {/* Schedule & End Date Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                    {msg.frequency && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#374151]">
                        {msg.frequency} Cycle
                      </span>
                    )}
                    {msg.endDate && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-[#B45309]">
                        Ends {msg.endDate}
                      </span>
                    )}
                  </div>

                  {/* Current Round Payout Pot Banner */}
                  <div className="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 to-[#F0FDFA] border border-amber-200/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Trophy size={15} className="text-[#B45309] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-[#92400E]">
                          This Round&apos;s Payout Pot
                        </p>
                        <p className="text-xs font-extrabold text-[#111827] truncate">
                          GH₵ {potTotal.toFixed(0)} → {currentTurnMember?.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Round Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#111827]">
                        GH₵ {collected.toFixed(0)}{' '}
                        <span className="font-normal text-[#6B7280]">
                          of GH₵ {potTotal.toFixed(0)}
                        </span>
                      </span>
                      <span className="font-bold text-[#0F766E]">
                        {paidCount}/{totalCount} paid
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#0F766E] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Expandable Rotation Schedule */}
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCollections((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }))
                      }
                      className="w-full py-1.5 px-2.5 rounded-xl bg-[#F8FAFC] hover:bg-gray-100 text-[11px] font-semibold text-[#374151] flex items-center justify-between cursor-pointer"
                    >
                      <span>Rotation Order &amp; Round Status</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="mt-2 space-y-1.5 px-1 animate-fade-in">
                        {members.map((m, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-1.5 text-xs"
                          >
                            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                              <span className="w-5 h-5 rounded-full bg-slate-100 text-[10px] font-bold text-[#374151] flex items-center justify-center shrink-0">
                                #{m.turn}
                              </span>
                              <span className="font-medium text-[#111827] truncate">
                                {m.name}
                              </span>
                              {m.receivedPayout && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#047857] shrink-0">
                                  Got Pot
                                </span>
                              )}
                              {m.turn === msg.currentRound && !m.receivedPayout && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-[#B45309] shrink-0">
                                  Next Pot
                                </span>
                              )}
                            </div>
                            {m.paid ? (
                              <span className="text-[11px] font-bold text-[#047857] shrink-0">
                                Paid ✓
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-[#B45309] shrink-0">
                                Pending
                              </span>
                            )}
                          </div>
                        ))}

                        {unpaidNames.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onSendMessage(chat.id, {
                                id: `rem-${Date.now()}`,
                                sender: 'me',
                                type: 'text',
                                text: `Susu reminder for ${unpaidNames.join(', ')}: Round ${msg.currentRound} (GH₵ ${msg.amount.toFixed(2)}) for ${msg.title} is due.`,
                                timestamp: 'Just now',
                              })
                            }
                            className="mt-1.5 w-full min-h-[34px] rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A]/60 text-[11px] font-bold text-[#92400E] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Bell size={12} />
                            <span>Remind Unpaid ({unpaidNames.length})</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Pay Susu CTA */}
                  {msg.paid ? (
                    <div className="min-h-[40px] rounded-xl bg-[#ECFDF5] text-[#047857] text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 size={15} />
                      <span>Paid Round {msg.currentRound} (GH₵ {msg.amount.toFixed(2)})</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isOffline}
                      onClick={() =>
                        onOpenPaySheet({
                          amount: msg.amount,
                          note: `${msg.title} (Round ${msg.currentRound})`,
                          messageId: msg.id,
                        })
                      }
                      className={`w-full min-h-[44px] rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        isOffline
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-[#0F766E] hover:bg-[#0D655E] text-white shadow-xs'
                      }`}
                    >
                      <span>
                        {isOffline
                          ? 'Offline — Reconnect to Pay'
                          : `Pay Susu (GH₵ ${msg.amount.toFixed(2)})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          }

          // Live Group Collection Card
          if (msg.type === 'collection') {
            const contributors = msg.contributors || [];
            const paidCount = contributors.filter((c) => c.paid).length;
            const totalCount = Math.max(1, contributors.length);
            const collected = paidCount * msg.amount;
            const target = totalCount * msg.amount;
            const pct = Math.min(100, Math.round((paidCount / totalCount) * 100));
            const isExpanded = !!expandedCollections[msg.id];
            const unpaidNames = contributors
              .filter((c) => !c.paid && !c.isMe)
              .map((c) => c.name.split(' ')[0]);

            return (
              <div key={msg.id} className="flex justify-center my-2">
                <div className="w-full max-w-[315px] rounded-3xl bg-white border border-[#0F766E]/25 p-4 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                        <Coins size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                          Group Collection
                        </p>
                        <h4 className="text-sm font-bold text-[#111827] truncate">
                          {msg.title}
                        </h4>
                        <p className="text-[11px] text-[#6B7280] truncate">
                          {msg.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[11px] font-bold shrink-0">
                      GH₵ {msg.amount.toFixed(0)}/ea
                    </span>
                  </div>

                  {/* Schedule & End Date Badges */}
                  {(msg.frequency || msg.endDate) && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      {msg.frequency && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#374151]">
                          {msg.frequency}
                        </span>
                      )}
                      {msg.endDate && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-[#B45309]">
                          Ends {msg.endDate}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Live Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#111827]">
                        GH₵ {collected.toFixed(0)}{' '}
                        <span className="font-normal text-[#6B7280]">
                          of GH₵ {target.toFixed(0)}
                        </span>
                      </span>
                      <span className="font-bold text-[#0F766E]">
                        {paidCount}/{totalCount} paid
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#0F766E] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Expandable Contributors Ledger */}
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCollections((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }))
                      }
                      className="w-full py-1.5 px-2.5 rounded-xl bg-[#F8FAFC] hover:bg-gray-100 text-[11px] font-semibold text-[#374151] flex items-center justify-between cursor-pointer"
                    >
                      <span>View Contributors ({paidCount}/{totalCount})</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="mt-2 space-y-1.5 px-1 animate-fade-in">
                        {contributors.map((member, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="font-medium text-[#111827] truncate">
                              {member.name}
                            </span>
                            {member.paid ? (
                              <span className="text-[11px] font-bold text-[#047857] shrink-0">
                                Paid ✓
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-[#B45309] shrink-0">
                                Pending
                              </span>
                            )}
                          </div>
                        ))}

                        {unpaidNames.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onSendMessage(chat.id, {
                                id: `rem-${Date.now()}`,
                                sender: 'me',
                                type: 'text',
                                text: `Friendly reminder for ${unpaidNames.join(', ')}: ${msg.title} (GH₵ ${msg.amount.toFixed(2)}) is still pending.`,
                                timestamp: 'Just now',
                              })
                            }
                            className="mt-1.5 w-full min-h-[34px] rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A]/60 text-[11px] font-bold text-[#92400E] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Bell size={12} />
                            <span>Remind Unpaid ({unpaidNames.length})</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Pay My Share CTA */}
                  {msg.paid ? (
                    <div className="min-h-[40px] rounded-xl bg-[#ECFDF5] text-[#047857] text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 size={15} />
                      <span>You Paid GH₵ {msg.amount.toFixed(2)}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isOffline}
                      onClick={() =>
                        onOpenPaySheet({
                          amount: msg.amount,
                          note: msg.title,
                          messageId: msg.id,
                        })
                      }
                      className={`w-full min-h-[44px] rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        isOffline
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-[#0F766E] hover:bg-[#0D655E] text-white shadow-xs'
                      }`}
                    >
                      <span>
                        {isOffline
                          ? 'Offline — Reconnect to Pay'
                          : `Pay My Share (GH₵ ${msg.amount.toFixed(2)})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          }

          // Product / Price Card or Payment Request Card
          if (msg.type === 'product' || msg.type === 'request') {
            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className="w-[82%] max-w-[290px] rounded-2xl bg-white border border-gray-200 p-3.5 shadow-2xs">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/20 flex items-center justify-center text-[#0F766E] shrink-0">
                      <ShoppingBag size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0F766E]">
                        {msg.type === 'request' ? 'Payment Request' : 'Product Offer'}
                      </p>
                      <h4 className="text-sm font-bold text-[#111827] leading-snug">
                        {msg.title}
                      </h4>
                      <p className="text-[11px] text-[#6B7280] mt-0.5">
                        {msg.subtitle}
                      </p>
                      <p className="mt-1.5 font-display text-base font-extrabold text-[#111827]">
                        GH₵ {msg.amount.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {msg.paid ? (
                    <div className="mt-3 min-h-[40px] rounded-xl bg-[#ECFDF5] text-[#047857] text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 size={15} />
                      <span>Paid &amp; Confirmed</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isOffline}
                      onClick={() =>
                        onOpenPaySheet({
                          amount: msg.amount,
                          note: msg.title,
                          messageId: msg.id,
                        })
                      }
                      className={`mt-3 w-full min-h-[44px] rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        isOffline
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-[#0F766E] hover:bg-[#0D655E] text-white shadow-xs'
                      }`}
                    >
                      <span>
                        {isOffline ? 'Offline — Reconnect to Pay' : 'Pay Now (MoMo / Sao Pay)'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          }

          // Interactive Voice Note Bubble
          if (msg.type === 'voice') {
            const isMe = msg.sender === 'me';
            const isPlaying = playingVoiceId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`w-[76%] max-w-[270px] px-3 py-2.5 rounded-2xl shadow-2xs ${
                    isMe
                      ? 'bg-[#0F766E] text-white rounded-br-sm'
                      : 'bg-white text-[#111827] border border-gray-200 rounded-bl-sm'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPlayingVoiceId(isPlaying ? null : msg.id)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                        isMe
                          ? 'bg-white/20 text-white hover:bg-white/30'
                          : 'bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
                      }`}
                      aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
                    >
                      {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-0.5 h-5">
                        {[4, 8, 5, 11, 7, 12, 6, 9, 4, 10, 6, 8].map((h, i) => (
                          <span
                            key={i}
                            className={`flex-1 rounded-full transition-all ${
                              isPlaying
                                ? isMe
                                  ? 'bg-white animate-pulse'
                                  : 'bg-[#0F766E] animate-pulse'
                                : isMe
                                ? 'bg-white/50'
                                : 'bg-gray-300'
                            }`}
                            style={{ height: `${h * 1.4}px` }}
                          />
                        ))}
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px]">
                        <span className={isMe ? 'text-white/80' : 'text-[#6B7280]'}>
                          0:{String(msg.durationSec || 12).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={cycleSpeed}
                          className={`px-1.5 py-0.2 rounded-full font-bold cursor-pointer ${
                            isMe
                              ? 'bg-white/20 text-white'
                              : 'bg-gray-100 text-[#374151]'
                          }`}
                        >
                          {playbackSpeed}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          // View Once Message Bubble
          if (msg.type === 'viewOnce') {
            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <button
                  type="button"
                  disabled={msg.opened}
                  onClick={() => {
                    if (!msg.opened) {
                      setRevealedViewOnce(msg);
                      onOpenViewOnce?.(chat.id, msg.id);
                    }
                  }}
                  className={`px-3.5 py-2.5 rounded-2xl border flex items-center gap-2 text-xs font-semibold shadow-2xs transition ${
                    msg.opened
                      ? 'bg-gray-100 border-gray-200 text-[#6B7280] cursor-default'
                      : isMe
                      ? 'bg-[#0F766E] border-[#0F766E] text-white cursor-pointer'
                      : 'bg-white border-gray-200 text-[#0F766E] hover:bg-[#F0FDFA] cursor-pointer'
                  }`}
                >
                  {msg.opened ? <EyeOff size={15} /> : <Eye size={15} />}
                  <span>
                    {msg.opened ? 'Opened • View Once' : '① Tap to View Once'}
                  </span>
                </button>
              </div>
            );
          }

          // Standard Text Bubble (with Quoted Reply, Emoji Reactions, & Read Ticks)
          const isMe = msg.sender === 'me';
          const showActionMenu = activeActionMsgId === msg.id;
          return (
            <div
              key={msg.id}
              className={`relative flex flex-col ${
                isMe ? 'items-end' : 'items-start'
              }`}
            >
              {/* Floating Reaction & Reply Bar on Tap */}
              {showActionMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mb-1.5 px-2 py-1 rounded-full bg-white border border-gray-200 shadow-lg flex items-center gap-1 z-20 animate-fade-in"
                >
                  {REACTION_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        onToggleReaction?.(chat.id, msg.id, emoji);
                        setActiveActionMsgId(null);
                      }}
                      className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center text-sm cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                  <div className="w-px h-4 bg-gray-200 mx-0.5" />
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(msg);
                      setActiveActionMsgId(null);
                    }}
                    className="px-2 py-1 rounded-full hover:bg-[#F0FDFA] text-[11px] font-semibold text-[#0F766E] flex items-center gap-1 cursor-pointer"
                  >
                    <Reply size={12} />
                    <span>Reply</span>
                  </button>
                </div>
              )}

              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveActionMsgId(showActionMenu ? null : msg.id);
                }}
                className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed shadow-2xs cursor-pointer transition ${
                  isMe
                    ? 'bg-[#0F766E] text-white rounded-br-sm'
                    : 'bg-white text-[#111827] border border-gray-200 rounded-bl-sm'
                }`}
              >
                {msg.senderName && !isMe && (
                  <p className="text-[11px] font-bold text-[#0F766E] mb-0.5">
                    {msg.senderName}
                  </p>
                )}

                {/* Quoted Reply Preview inside Bubble */}
                {msg.replyTo && (
                  <div
                    className={`mb-1.5 px-2.5 py-1.5 rounded-xl border-l-3 text-xs ${
                      isMe
                        ? 'bg-black/15 border-white/70 text-white/90'
                        : 'bg-[#F8F9FA] border-[#0F766E] text-[#4B5563]'
                    }`}
                  >
                    <p className="font-bold text-[10px]">{msg.replyTo.senderName}</p>
                    <p className="truncate">{msg.replyTo.snippet}</p>
                  </div>
                )}

                <p>{msg.text}</p>

                <div
                  className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                    isMe ? 'text-white/75' : 'text-[#6B7280]'
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {isMe && <ReadTicks status={msg.status || 'read'} />}
                </div>
              </div>

              {/* Reaction Pills */}
              {msg.reactions && msg.reactions.length > 0 && (
                <div className="mt-1 flex items-center gap-1 px-1">
                  {msg.reactions.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleReaction?.(chat.id, msg.id, emoji);
                      }}
                      className="px-1.5 py-0.5 rounded-full bg-white border border-gray-200 shadow-2xs text-xs cursor-pointer hover:scale-105 transition"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* View Once Reveal Overlay */}
      {revealedViewOnce && (
        <div
          onClick={() => setRevealedViewOnce(null)}
          className="absolute inset-0 z-40 bg-black/80 flex flex-col items-center justify-center p-6 text-center text-white animate-fade-in cursor-pointer"
        >
          <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-4">
            ① View Once • Disappears on close
          </span>
          <p className="font-display text-xl font-bold max-w-xs">
            {revealedViewOnce.secretText}
          </p>
          <p className="mt-6 text-xs text-white/60">Tap anywhere to close</p>
        </div>
      )}

      {/* Floating Green Plus Quick Action on 1-on-1 Chat Page */}
      {!attachOpen && !isRecording && (
        <div className="absolute bottom-[74px] right-3.5 flex flex-col items-end gap-2 z-20">
          {floatFabOpen && (
            <div className="bg-white/95 backdrop-blur-md border border-gray-200/80 rounded-2xl shadow-xl p-2 w-56 animate-fade-in space-y-1">
              {chat.isGroup && onStartGroupCollection && (
                <button
                  type="button"
                  onClick={() => {
                    setFloatFabOpen(false);
                    onStartGroupCollection(chat);
                  }}
                  className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] text-[#0F766E] flex items-center justify-center shrink-0">
                    <Coins size={14} />
                  </span>
                  <span>Start Group Collection</span>
                </button>
              )}
              {chat.isGroup && onStartGroupSusu && (
                <button
                  type="button"
                  onClick={() => {
                    setFloatFabOpen(false);
                    onStartGroupSusu(chat);
                  }}
                  className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-amber-50 hover:text-[#B45309] cursor-pointer transition"
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-50 text-[#B45309] flex items-center justify-center shrink-0">
                    <RefreshCw size={14} />
                  </span>
                  <span>Start Group Susu</span>
                </button>
              )}
              {!chat.isGroup && onCreateGroupFromChat && (
                <button
                  type="button"
                  onClick={() => {
                    setFloatFabOpen(false);
                    onCreateGroupFromChat(chat);
                  }}
                  className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] text-[#0F766E] flex items-center justify-center shrink-0">
                    <Users size={14} />
                  </span>
                  <span className="truncate">
                    Create Group with {chat.name.split(' ')[0]}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFloatFabOpen(false);
                  handleSendAttachment('product');
                }}
                className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
              >
                <span className="w-7 h-7 rounded-lg bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                  <ShoppingBag size={14} />
                </span>
                <span>Send Product Card</span>
              </button>
              <button
                type="button"
                disabled={isOffline}
                onClick={() => {
                  setFloatFabOpen(false);
                  onOpenPaySheet({ amount: '', note: '' });
                }}
                className="w-full min-h-[44px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F0FDFA] hover:text-[#0F766E] disabled:opacity-50 cursor-pointer transition"
              >
                <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 font-display font-extrabold flex items-center justify-center shrink-0">
                  ₵
                </span>
                <span>Pay {chat.name.split(' ')[0]}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setFloatFabOpen((v) => !v)}
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#10B981] via-[#0F766E] to-[#115E59] hover:brightness-105 text-white shadow-lg shadow-[#0F766E]/30 flex items-center justify-center transition active:scale-95 cursor-pointer"
            aria-label="Quick chat actions"
            title="Create Group & Quick Actions"
          >
            {floatFabOpen ? <X size={20} /> : <Plus size={22} />}
          </button>
        </div>
      )}

      {/* Quoted Reply Banner above Composer */}
      {replyingTo && (
        <div className="px-3 py-2 bg-white border-t border-gray-200 flex items-center justify-between gap-2 animate-fade-in">
          <div className="pl-2.5 border-l-3 border-[#0F766E] min-w-0">
            <p className="text-[11px] font-bold text-[#0F766E]">
              Replying to {replyingTo.sender === 'me' ? 'yourself' : chat.name}
            </p>
            <p className="text-xs text-[#4B5563] truncate">
              {replyingTo.text || replyingTo.title || 'Voice note'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Attachment Bottom Sheet */}
      {attachOpen && (
        <div className="bg-white border-t border-gray-200 px-3 py-3 grid grid-cols-5 gap-1.5 animate-slide-up">
          {[
            { id: 'gallery', label: 'Gallery', icon: ImageIcon, color: 'text-blue-600 bg-blue-50' },
            { id: 'camera', label: 'Camera', icon: Camera, color: 'text-purple-600 bg-purple-50' },
            { id: 'product', label: 'Product', icon: ShoppingBag, color: 'text-[#0F766E] bg-[#F0FDFA]' },
            { id: 'viewOnce', label: 'View Once', icon: Eye, color: 'text-emerald-700 bg-emerald-50' },
            { id: 'location', label: 'Location', icon: MapPin, color: 'text-amber-600 bg-amber-50' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSendAttachment(item.id)}
                className="flex flex-col items-center gap-1 py-2 rounded-xl hover:bg-[#F8F9FA] cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.color}`}>
                  <Icon size={18} />
                </div>
                <span className="text-[10px] font-medium text-[#374151]">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Composer Bar (or Voice Note Recorder) */}
      {isRecording ? (
        <div className="px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-white border-t border-gray-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsRecording(false)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#EF4444] hover:bg-red-50 cursor-pointer"
            aria-label="Cancel voice recording"
          >
            <Trash2 size={18} />
          </button>

          <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full bg-red-50 text-xs font-bold text-[#DC2626]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] animate-pulse" />
            <span>Recording Voice Note... 0:{String(recordSec).padStart(2, '0')}</span>
          </div>

          <button
            type="button"
            onClick={handleSendVoiceNote}
            className="w-11 h-11 rounded-full bg-[#0F766E] hover:bg-[#0D655E] text-white flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Send voice note"
          >
            <Send size={18} />
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          className="px-2 sm:px-2.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-white border-t border-gray-200 flex items-center gap-1 sm:gap-1.5 shrink-0"
        >
          <button
            type="button"
            onClick={() => setAttachOpen((v) => !v)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#4B5563] hover:bg-[#F8F9FA] cursor-pointer shrink-0"
            aria-label="Attachments"
          >
            {attachOpen ? <X size={20} /> : <Plus size={22} />}
          </button>

          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message..."
            className="min-w-0 flex-1 min-h-[42px] sm:min-h-[44px] px-3 sm:px-3.5 rounded-full bg-[#F8F9FA] border border-gray-200 text-sm text-[#111827] focus:outline-none focus:border-[#0F766E]"
          />

          {/* Dedicated [₵] Pay Button */}
          <button
            type="button"
            disabled={isOffline}
            onClick={() => onOpenPaySheet({ amount: '', note: '' })}
            className={`h-11 px-3 rounded-full font-display font-extrabold text-sm flex items-center justify-center gap-1 shrink-0 transition cursor-pointer ${
              isOffline
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/30 hover:bg-[#CCFBF1]'
            }`}
            aria-label="Open in-chat payment"
            title="Pay in chat"
          >
            <span>₵</span>
            <span className="text-xs font-bold">Pay</span>
          </button>

          {draft.trim() ? (
            <button
              type="submit"
              className="w-11 h-11 rounded-full bg-[#0F766E] hover:bg-[#0D655E] text-white flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsRecording(true)}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#4B5563] hover:bg-[#F8F9FA] shrink-0 cursor-pointer"
              aria-label="Record voice note"
              title="Tap to record voice note"
            >
              <Mic size={20} />
            </button>
          )}
        </form>
      )}

      {/* Full-Screen Contact / Group Info */}
      {showContactInfo && (
        <ContactInfoScreen
          chat={chat}
          allChats={allChats}
          isOffline={isOffline}
          onBack={() => setShowContactInfo(false)}
          onPay={() => onOpenPaySheet({ amount: '', note: '' })}
          onSearchInChat={() => setSearchOpen(true)}
          onCreateGroup={() => onCreateGroupFromChat?.(chat)}
          onSetDisappearing={onSetDisappearing}
          onTogglePin={onTogglePinChat}
          onUpdateGroupInfo={onUpdateGroupInfo}
          onViewReceipt={onViewReceipt}
        />
      )}
    </div>
  );
}
