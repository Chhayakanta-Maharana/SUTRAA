import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import DashboardDesignModal from './DashboardDesignModal';
import {
  Search,
  MoreVertical,
  MessageSquarePlus,
  MessageSquare,
  Radio,
  Users,
  Phone,
  Settings,
  Check,
  CheckCheck,
  Sparkles,
  ChevronRight,
  X,
  Send,
  ArrowLeft,
  Eye,
  Activity,
  Sliders,
  Pin,
  Archive,
  Star,
  VolumeX,
  Trash2,
  Palette,
  Zap
} from 'lucide-react';

export default function ChatsTab() {
  const {
    chats,
    filter,
    setFilter,
    setActiveChat,
    searchQuery,
    setSearchQuery,
    setShowNewChatModal,
    setActiveTab,
    isDarkMode,
    pinChat,
    archiveChat,
    muteChat,
    deleteChat,
    sendMessage,
    activeDashboard,
    currentTheme,
    wallpaperIntensity,
    setWallpaperIntensity,
    characterActionState,
    setCharacterActionState
  } = useChat();

  const [showDesignModal, setShowDesignModal] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showWallpaperControls, setShowWallpaperControls] = useState(false);

  // View Archived Chats folder
  const [viewingArchived, setViewingArchived] = useState(false);

  // Context Menu for a Chat item
  const [contextChat, setContextChat] = useState(null);

  // Starred Messages Modal
  const [showStarredModal, setShowStarredModal] = useState(false);

  // Broadcast Modal
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const archivedChats = chats.filter((c) => c.is_archived);
  const unarchivedChats = chats.filter((c) => !c.is_archived);

  // Target collection based on whether user opened Archived folder
  const baseChats = viewingArchived ? archivedChats : unarchivedChats;

  // Filter items
  const filteredChats = baseChats.filter((c) => {
    if (searchQuery.trim()) {
      const matchName = c.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchMsg = c.last_message?.text?.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchName && !matchMsg) return false;
    }

    if (filter === 'Unread') {
      return (c.unread_count || 0) > 0;
    }
    if (filter === 'Groups') {
      return c.type === 'group' || c.category === 'groups';
    }
    if (filter === 'Personal') {
      return c.type === 'direct' || c.category === 'personal';
    }
    return true;
  });

  // Sort: Pinned chats first, then by lastMsgTime / updated_at
  const sortedChats = [...filteredChats].sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    return 0;
  });

  const unreadTotal = chats.reduce((acc, c) => acc + (c.unread_count > 0 ? 1 : 0), 0);

  // Collect all starred messages across cached chats in localStorage
  const allStarredMessages = [];
  try {
    for (const chat of chats) {
      const saved = localStorage.getItem(`sutraa_msgs_${chat.id}`);
      if (saved) {
        const msgs = JSON.parse(saved);
        for (const m of msgs) {
          if (m.is_starred) {
            allStarredMessages.push({ ...m, chatName: chat.name, chatAvatar: chat.avatar });
          }
        }
      }
    }
  } catch (e) {}

  // Handle Send Broadcast
  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim() || selectedRecipients.length === 0) return;

    for (const chatId of selectedRecipients) {
      const target = chats.find((c) => c.id === chatId);
      if (target) {
        setActiveChat(target);
        sendMessage(`📢 [Broadcast] ${broadcastMessage.trim()}`);
      }
    }

    showToast(`Broadcast sent to ${selectedRecipients.length} chats!`);
    setBroadcastMessage('');
    setSelectedRecipients([]);
    setShowBroadcastModal(false);
  };

  const activeTheme = currentTheme || activeDashboard;

  return (
    <div
      className={`flex flex-col h-full relative overflow-hidden transition-colors duration-500 ${
        activeTheme?.bgBase || 'bg-[#080d1a]'
      } text-slate-100`}
    >
      {/* ================= 1. ENTIRE DASHBOARD BACKGROUND WALLPAPER LAYER ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        {/* Full-Bleed Character Artwork (Fills Entire Dashboard) */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 transform scale-100"
          style={{
            backgroundImage: `url(${
              activeTheme?.id === 'solo_leveling'
                ? '/solo_leveling_bg.jpg'
                : activeTheme?.id === 'naruto'
                ? '/naruto_bg.jpg'
                : activeTheme?.id === 'demon_slayer'
                ? '/demon_slayer_bg.jpg'
                : (activeTheme?.characterWatermark || activeTheme?.characterArt || activeTheme?.wallpaperUrl)
            })`,
            opacity: activeTheme?.id === 'solo_leveling' || activeTheme?.id === 'naruto' || activeTheme?.id === 'demon_slayer' ? 0.92 : ((wallpaperIntensity || 0.55) * 0.7),
            filter: 'contrast(1.15) brightness(1.0)',
          }}
        />

        {/* Vignette & Ambient Radial Glow Matching Current Selected Theme */}
        <div className={`absolute inset-0 pointer-events-none ${
          activeTheme?.id === 'solo_leveling'
            ? 'bg-gradient-to-b from-[#060410]/75 via-[#060410]/20 to-[#060410]/85'
            : activeTheme?.id === 'naruto'
            ? 'bg-gradient-to-b from-[#0e0703]/75 via-[#0e0703]/25 to-[#0e0703]/85'
            : activeTheme?.id === 'demon_slayer'
            ? 'bg-gradient-to-b from-[#120504]/75 via-[#120504]/25 to-[#120504]/85'
            : 'bg-gradient-to-b from-black/85 via-black/65 to-black/95'
        }`} />
        <div
          className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen"
          style={{
            background: `radial-gradient(circle at 50% 30%, ${activeTheme?.glowColor || 'rgba(56, 189, 248, 0.35)'}, transparent 70%)`
          }}
        />

        {/* Theme element rune */}
        <div className="absolute top-28 left-6 text-sm opacity-35 animate-bounce">
          {activeTheme?.elementIcon || '⚡'}
        </div>
        <div className="absolute top-64 right-8 text-xs opacity-40 animate-pulse">
          {activeTheme?.elementIcon || '⚡'}
        </div>
        <div className="absolute bottom-40 left-10 text-sm opacity-30 animate-ping">
          {activeTheme?.elementIcon || '⚡'}
        </div>
      </div>

      {/* ================= 2. TOP HEADER BAR ================= */}
      <header
        className={`px-3 sm:px-4 pt-3 pb-2.5 z-20 backdrop-blur-md sticky top-0 transition-all ${
          activeTheme?.headerBg || 'bg-[#0a1120]/95 border-b border-cyan-950/60'
        }`}
      >
        {!showSearch ? (
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            {/* Logo / Brand Name */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {viewingArchived ? (
                <button
                  onClick={() => setViewingArchived(false)}
                  className="p-1 -ml-1 text-slate-300 hover:text-white"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <img
                  src="/sutraa-icon.png"
                  alt="SUTRAA"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl shadow-md shadow-emerald-500/20 object-contain"
                />
              )}
              <span className="font-extrabold tracking-wider text-base sm:text-lg text-white">
                {viewingArchived ? 'Archived' : 'SUTRAA'}
              </span>
            </div>

            {/* Dynamic Active Theme / Character Pill */}
            {!viewingArchived && (
              <button
                onClick={() => setShowDesignModal(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold border backdrop-blur-md shadow-md min-w-0 max-w-[110px] xs:max-w-[130px] sm:max-w-[160px] truncate transition-all hover:scale-105 active:scale-95 shrink"
                style={{
                  backgroundColor:
                    activeTheme?.id === 'solo_leveling'
                      ? 'rgba(26, 15, 53, 0.85)'
                      : activeTheme?.id === 'naruto'
                      ? 'rgba(28, 14, 6, 0.85)'
                      : activeTheme?.id === 'demon_slayer'
                      ? 'rgba(32, 10, 8, 0.85)'
                      : 'rgba(255, 255, 255, 0.08)',
                  borderColor:
                    activeTheme?.id === 'solo_leveling'
                      ? 'rgba(168, 85, 247, 0.75)'
                      : activeTheme?.id === 'naruto'
                      ? 'rgba(249, 115, 22, 0.75)'
                      : activeTheme?.id === 'demon_slayer'
                      ? 'rgba(239, 68, 68, 0.75)'
                      : activeTheme?.accentColor,
                  color: '#fff',
                  boxShadow:
                    activeTheme?.id === 'solo_leveling'
                      ? '0 0 12px rgba(168, 85, 247, 0.5)'
                      : activeTheme?.id === 'naruto'
                      ? '0 0 12px rgba(249, 115, 22, 0.5)'
                      : activeTheme?.id === 'demon_slayer'
                      ? '0 0 12px rgba(239, 68, 68, 0.5)'
                      : `0 0 10px ${activeTheme?.glowColor || 'rgba(56, 189, 248, 0.35)'}`
                }}
                title="Click to change Theme"
              >
                <span className="text-xs shrink-0">{activeTheme?.elementIcon || '👑'}</span>
                <span className="truncate font-medium tracking-tight">
                  {activeTheme?.id === 'solo_leveling'
                    ? 'Solo Leveling'
                    : activeTheme?.id === 'naruto'
                    ? 'Naruto'
                    : activeTheme?.id === 'demon_slayer'
                    ? 'Demon Slayer'
                    : activeTheme?.title?.split(' ')[0] || 'Theme'}
                </span>
                <ChevronRight className="w-3 h-3 shrink-0 opacity-70" />
              </button>
            )}

            {/* Header Action Icons */}
            <div className="flex items-center gap-0.5 sm:gap-1 text-slate-300 shrink-0">
              <button
                onClick={() => setShowWallpaperControls(!showWallpaperControls)}
                className={`p-1.5 sm:p-2 rounded-full transition-all ${
                  showWallpaperControls ? 'bg-white/20 text-white' : 'hover:bg-white/10'
                }`}
                title="Adjust Full-Screen Character Wallpaper Prominence (Balancer)"
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowSearch(true)}
                className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-all"
                title="Search Chats"
              >
                <Search className="w-4 h-4" />
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-all"
                  title="Menu"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                {showMenu && (
                  <>
                    {/* Backdrop to close menu when tapping outside */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-44 sm:w-48 rounded-2xl shadow-2xl py-1.5 z-50 border bg-[#180928]/95 border-purple-900/60 backdrop-blur-xl text-slate-200 animate-fadeIn">
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setShowNewChatModal(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-xs font-medium"
                      >
                        New group
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setShowBroadcastModal(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-xs font-medium"
                      >
                        New broadcast
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setShowStarredModal(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-xs font-medium flex items-center justify-between"
                      >
                        <span>Starred messages</span>
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      </button>
                      <div className="border-t border-white/10 my-1" />
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setShowDesignModal(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-xs font-semibold flex items-center space-x-2 text-cyan-400"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Theme & Character Hub</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setActiveTab('profile');
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-xs font-semibold text-emerald-400"
                      >
                        Settings
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center w-full space-x-2 py-1">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search chats, contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full bg-transparent outline-none text-sm text-white"
            />
            <button
              onClick={() => {
                setShowSearch(false);
                setSearchQuery('');
              }}
              className="p-1 rounded-full text-gray-400 hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Quick Wallpaper Intensity Slider Dropdown */}
        {showWallpaperControls && (
          <div className="mt-3 p-2.5 rounded-xl bg-black/85 border border-white/15 backdrop-blur-md flex items-center justify-between gap-3 text-xs shadow-2xl animate-fadeIn">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-[11px] text-slate-300 font-medium shrink-0 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                <span>Artwork:</span>
              </span>
              <input
                type="range"
                min="0.15"
                max="0.85"
                step="0.05"
                value={wallpaperIntensity || 0.55}
                onChange={(e) => setWallpaperIntensity(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setWallpaperIntensity(0.25)}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  (wallpaperIntensity || 0.55) <= 0.3 ? 'bg-white/20 text-white' : 'bg-black/40 text-slate-400'
                }`}
              >
                Subtle
              </button>
              <button
                onClick={() => setWallpaperIntensity(0.5)}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  (wallpaperIntensity || 0.55) > 0.3 && (wallpaperIntensity || 0.55) <= 0.6
                    ? 'bg-white/20 text-white'
                    : 'bg-black/40 text-slate-400'
                }`}
              >
                Balanced
              </button>
              <button
                onClick={() => setWallpaperIntensity(0.75)}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  (wallpaperIntensity || 0.55) > 0.6 ? 'bg-white/20 text-white' : 'bg-black/40 text-slate-400'
                }`}
              >
                Cinematic
              </button>
            </div>
          </div>
        )}

        {/* Category Filter Pills (All, Unread, Groups, Personal) */}
        {!viewingArchived && (
          <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar py-0.5">
            {['All', 'Unread', 'Groups', 'Personal'].map((tab) => {
              const isActive = filter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? `${activeTheme?.chipActive || 'bg-cyan-600 text-white'} shadow-md`
                      : activeTheme?.id === 'solo_leveling' || activeTheme?.id === 'naruto'
                      ? 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
                      : 'bg-white/10 hover:bg-white/15 text-slate-300'
                  }`}
                >
                  <span>{tab}</span>
                  {tab === 'Unread' && unreadTotal > 0 && (
                    <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                      {unreadTotal}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Archived Chats Folder Row */}
      {!viewingArchived && archivedChats.length > 0 && (
        <div
          onClick={() => setViewingArchived(true)}
          className="mx-3 my-1 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors z-10"
        >
          <div className="flex items-center space-x-3 text-cyan-300">
            <Archive className="w-5 h-5" />
            <span className="text-xs font-semibold">Archived Chats</span>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-950/60 text-cyan-300 border border-cyan-500/30">
            {archivedChats.length}
          </span>
        </div>
      )}

      {/* ================= 4. CHAT LIST (WITH BACKGROUND WALLPAPER PASS-THROUGH) ================= */}
      <main className="flex-1 overflow-y-auto px-2 z-10 space-y-1 divide-y divide-slate-800/40 pb-24">
        {sortedChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
            <MessageSquare className="w-8 h-8 opacity-40 mb-2" />
            <p className="text-xs">
              {viewingArchived ? 'No archived chats' : 'No chats found'}
            </p>
            {!viewingArchived && (
              <button
                onClick={() => setShowNewChatModal(true)}
                className="mt-3 px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full text-xs font-bold shadow transition-all"
              >
                Start a New Chat
              </button>
            )}
          </div>
        ) : (
          sortedChats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => setActiveChat(chat)}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextChat(chat);
              }}
              className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 active:bg-white/10 cursor-pointer transition-all duration-150 backdrop-blur-[1px] group"
            >
              {/* Avatar with Status badge */}
              <div className="shrink-0 relative">
                {chat.avatar ? (
                  <img
                    src={chat.avatar}
                    alt={chat.name}
                    className="w-12 h-12 rounded-full object-cover ring-1 ring-white/10"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs border border-slate-700/60">
                    {chat.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                {chat.is_online && (
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#0c1317]"></span>
                )}
              </div>

              {/* Conversation Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-semibold text-white truncate flex items-center gap-1.5">
                    <span>{chat.name}</span>
                    {chat.is_pinned && (
                      <Pin className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                    )}
                  </h3>
                  <span className="text-[11px] text-slate-400 shrink-0 font-medium">
                    {chat.lastMsgTime || '8:53 AM'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 truncate">
                    {chat.last_message?.sender_id === 'me' &&
                      (chat.last_message?.status === 'read' ? (
                        <CheckCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ))}
                    <p className="truncate text-[12px] opacity-90">
                      {chat.last_message?.text || 'Tap to start conversation'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1.5 ml-1 shrink-0">
                    {chat.is_muted && (
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    {chat.unread_count > 0 && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white shrink-0 shadow-sm"
                        style={{
                          background: `linear-gradient(135deg, ${activeTheme?.accentColor}, ${activeTheme?.glowColor || 'rgba(56, 189, 248, 0.35)'})`
                        }}
                      >
                        {chat.unread_count}
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setContextChat(chat);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded-full transition-opacity text-slate-400"
                      title="Chat options"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      {/* ================= 5. FLOATING ACTION BUTTON (COMPOSE) ================= */}
      <button
        onClick={() => setShowNewChatModal(true)}
        className={`absolute bottom-20 right-5 z-20 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-2xl ${
          activeTheme?.fabBg || 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white'
        }`}
        aria-label="New Chat"
      >
        <MessageSquarePlus className="w-6 h-6" />
      </button>

      {/* Context Menu Sheet for Chat */}
      {contextChat && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fadeIn"
          onClick={() => setContextChat(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-4 shadow-2xl bg-[#141b2d] border border-slate-700/80 text-white animate-slideDown"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center space-x-3 pb-3 border-b border-white/10 mb-2">
              <img
                src={contextChat.avatar}
                alt={contextChat.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="min-w-0">
                <h4 className="font-bold text-sm truncate">{contextChat.name}</h4>
                <p className="text-[11px] text-slate-400">Quick Actions</p>
              </div>
            </div>

            <div className="space-y-1">
              {/* Pin */}
              <button
                onClick={() => {
                  pinChat(contextChat.id);
                  showToast(contextChat.is_pinned ? 'Chat unpinned' : 'Chat pinned 📌');
                  setContextChat(null);
                }}
                className="w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-xs font-semibold hover:bg-white/10"
              >
                <Pin className="w-4 h-4 text-cyan-400" />
                <span>{contextChat.is_pinned ? 'Unpin chat' : 'Pin chat to top'}</span>
              </button>

              {/* Archive */}
              <button
                onClick={() => {
                  archiveChat(contextChat.id);
                  showToast(contextChat.is_archived ? 'Chat unarchived' : 'Chat archived 📥');
                  setContextChat(null);
                }}
                className="w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-xs font-semibold hover:bg-white/10"
              >
                <Archive className="w-4 h-4 text-purple-400" />
                <span>{contextChat.is_archived ? 'Unarchive chat' : 'Archive chat'}</span>
              </button>

              {/* Mute */}
              <button
                onClick={() => {
                  muteChat(contextChat.id);
                  showToast(contextChat.is_muted ? 'Notifications unmuted' : 'Chat muted 🔇');
                  setContextChat(null);
                }}
                className="w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-xs font-semibold hover:bg-white/10"
              >
                <VolumeX className="w-4 h-4 text-amber-400" />
                <span>{contextChat.is_muted ? 'Unmute notifications' : 'Mute notifications'}</span>
              </button>

              {/* Delete */}
              <button
                onClick={() => {
                  deleteChat(contextChat.id);
                  showToast('Chat deleted');
                  setContextChat(null);
                }}
                className="w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete conversation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Starred Messages Modal */}
      {showStarredModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[80vh] flex flex-col rounded-2xl p-5 shadow-2xl bg-[#0f1523] border border-slate-700/80 text-white animate-scaleIn">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
              <div className="flex items-center space-x-2 text-amber-400">
                <Star className="w-5 h-5 fill-current" />
                <h3 className="font-bold text-base text-inherit">Starred Messages</h3>
              </div>
              <button
                onClick={() => setShowStarredModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {allStarredMessages.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <Star className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p>No starred messages yet.</p>
                  <p className="text-[11px] mt-1">Tap and hold any message in a chat to star it!</p>
                </div>
              ) : (
                allStarredMessages.map((m, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl border bg-slate-900/80 border-white/10"
                  >
                    <div className="flex items-center space-x-2 mb-1.5">
                      <img
                        src={m.chatAvatar}
                        alt={m.chatName}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-bold text-cyan-400">{m.chatName}</span>
                    </div>
                    <p className="text-xs leading-relaxed">{m.text}</p>
                    <span className="text-[10px] text-slate-400 float-right mt-1">
                      {new Date(m.created_at || Date.now()).toLocaleTimeString([], {
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Broadcast Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl p-5 shadow-2xl bg-[#0f1523] border border-slate-700/80 text-white animate-scaleIn">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Radio className="w-5 h-5" />
                <h3 className="font-bold text-base text-inherit">New Broadcast</h3>
              </div>
              <button
                onClick={() => setShowBroadcastModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400 mb-3">
              Only contacts with your number in their address book will receive your broadcast message.
            </p>

            <form onSubmit={handleSendBroadcast} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                  Select Recipients ({selectedRecipients.length} selected)
                </label>
                <div className="space-y-1.5 max-h-40 overflow-y-auto mt-1 border border-white/10 rounded-xl p-2 bg-black/30">
                  {chats.map((c) => {
                    const isSelected = selectedRecipients.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedRecipients((prev) =>
                            isSelected ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                          );
                        }}
                        className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-950/60 text-cyan-300'
                            : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-xs font-medium truncate">{c.name}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="accent-cyan-400"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                  Broadcast Message *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Type announcement message..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl text-xs outline-none bg-slate-900 border border-slate-700 text-white focus:border-cyan-400"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold bg-white/10 text-slate-300 hover:bg-white/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={selectedRecipients.length === 0 || !broadcastMessage.trim()}
                  className={`flex-1 py-2 text-white font-bold rounded-xl text-xs shadow disabled:opacity-50 ${
                    activeTheme?.fabBg || 'bg-cyan-600'
                  }`}
                >
                  Send Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dashboard Theme & Character Hub Modal */}
      <DashboardDesignModal
        isOpen={showDesignModal}
        onClose={() => setShowDesignModal(false)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-50 bg-[#111b21] text-white px-4 py-2 rounded-full shadow-2xl border border-white/15 text-xs font-medium flex items-center space-x-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
