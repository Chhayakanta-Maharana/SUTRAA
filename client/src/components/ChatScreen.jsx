import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import ChatProfileModal from './ChatProfileModal';
import SecurityCodeModal from './SecurityCodeModal';
import {
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  Smile,
  Paperclip,
  Camera,
  Mic,
  Send,
  Check,
  CheckCheck,
  Share2,
  FileText,
  Image as ImageIcon,
  Headphones,
  MapPin,
  UserCheck,
  BarChart2,
  Play,
  Pause,
  Star,
  Copy,
  Trash2,
  CornerUpLeft,
  X,
  Search,
  ExternalLink,
  Plus,
  Lock,
  Eye,
  Sparkles,
  Sliders
} from 'lucide-react';

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

const SAMPLE_LOCATIONS = [
  { title: 'Current GPS Location', address: 'Cyber Towers, HITEC City, Hyderabad', coords: '17.4504,78.3808' },
  { title: 'Tech Hub Central', address: 'Indiranagar 100ft Road, Bengaluru, Karnataka', coords: '12.9716,77.5946' },
  { title: 'Connaught Place', address: 'Radial Road 1, New Delhi, Delhi', coords: '28.6315,77.2167' },
  { title: 'Marine Drive Promenade', address: 'Netaji Subhash Chandra Bose Rd, Mumbai', coords: '18.9432,72.8230' }
];

const PRESET_CONTACTS = [
  { name: 'Priya Sharma', phone: '+91 98765 22222', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80' },
  { name: 'Aman Kumar', phone: '+91 98765 33333', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
  { name: 'Rahul Mehta', phone: '+91 98765 44444', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80' },
  { name: 'Sneha Das', phone: '+91 98765 55555', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80' }
];

export default function ChatScreen() {
  const {
    currentUser,
    activeChat,
    setActiveChat,
    messages,
    sendMessage,
    startCall,
    partnerTyping,
    isDarkMode,
    reactToMessage,
    deleteMessage,
    starMessage,
    votePoll,
    createNewChat,
    chatWallpaper,
    getGroupData,
    currentTheme,
    wallpaperIntensity,
    setWallpaperIntensity
  } = useChat();

  const [showWallpaperControls, setShowWallpaperControls] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);

  const [inputMessage, setInputMessage] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // In-Chat Search
  const [showInChatSearch, setShowInChatSearch] = useState(false);
  const [inChatSearchQuery, setInChatSearchQuery] = useState('');

  // Replying To Message (Quote)
  const [replyingTo, setReplyingTo] = useState(null);

  // Active Context Menu on Message
  const [activeMessageActionId, setActiveMessageActionId] = useState(null);

  // Audio Playback Simulation State
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const [audioProgress, setAudioProgress] = useState({});
  const [voiceSpeed, setVoiceSpeed] = useState('1x');

  // Modals for Attachments
  const [showPollModal, setShowPollModal] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['Yes, definitely!', 'Maybe later', 'Need more details']);

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Group Hierarchy & Permissions State
  const [groupData, setGroupData] = useState(() => {
    return activeChat?.type === 'group' && getGroupData ? getGroupData(activeChat.id) : null;
  });

  useEffect(() => {
    if (activeChat?.type === 'group' && getGroupData) {
      setGroupData(getGroupData(activeChat.id));
    } else {
      setGroupData(null);
    }
  }, [activeChat, showProfileModal]);

  const myParticipant = groupData?.participants?.find((p) => p.id === 'p_you');
  const myRole = myParticipant?.role || 'creator';
  const isPrivileged = myRole === 'creator' || myRole === 'admin' || myRole === 'co_admin';
  const isAnnouncementGroup = Boolean(
    activeChat?.is_announcement ||
    activeChat?.id?.startsWith('c_ann_') ||
    activeChat?.id?.startsWith('comm_')
  );
  const onlyAdminsCanSend = Boolean(
    groupData?.permissions?.send_messages === 'admins' || isAnnouncementGroup
  );
  const canSendMessages = !(activeChat?.type === 'group' && !isPrivileged && onlyAdminsCanSend);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const recordTimerRef = useRef(null);
  const audioIntervalRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, partnerTyping]);

  // Audio Playback Simulation
  const togglePlayAudio = (msgId) => {
    if (playingAudioId === msgId) {
      clearInterval(audioIntervalRef.current);
      setPlayingAudioId(null);
    } else {
      clearInterval(audioIntervalRef.current);
      setPlayingAudioId(msgId);
      const current = audioProgress[msgId] || 0;
      let progress = current >= 100 ? 0 : current;

      audioIntervalRef.current = setInterval(() => {
        progress += 10;
        setAudioProgress((prev) => ({ ...prev, [msgId]: progress }));
        if (progress >= 100) {
          clearInterval(audioIntervalRef.current);
          setPlayingAudioId(null);
          setAudioProgress((prev) => ({ ...prev, [msgId]: 0 }));
        }
      }, voiceSpeed === '2x' ? 250 : voiceSpeed === '1.5x' ? 350 : 500);
    }
  };

  const cycleVoiceSpeed = () => {
    setVoiceSpeed((prev) => (prev === '1x' ? '1.5x' : prev === '1.5x' ? '2x' : '1x'));
  };

  const handleStartRecording = () => {
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    setIsRecording(true);
    setRecordDuration(0);
    recordTimerRef.current = setInterval(() => {
      setRecordDuration((prev) => prev + 1);
    }, 1000);
  };

  const handleStopRecording = (shouldSend = true) => {
    clearInterval(recordTimerRef.current);
    setIsRecording(false);
    if (shouldSend && recordDuration > 0) {
      if (!canSendMessages) {
        showToast('Only admins can send messages to this group');
        setRecordDuration(0);
        return;
      }
      sendMessage(`🎙️ Voice Message (${formatDuration(recordDuration)})`, null, 'audio', {
        reply_to: replyingTo
      });
      setReplyingTo(null);
    }
    setRecordDuration(0);
  };

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSend = (e) => {
    e?.preventDefault();
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    if (!inputMessage.trim()) return;
    sendMessage(inputMessage.trim(), null, 'none', {
      reply_to: replyingTo
    });
    setInputMessage('');
    setShowEmojis(false);
    setReplyingTo(null);
  };

  const handleFileUpload = (e) => {
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        sendMessage('', reader.result, 'image', {
          reply_to: replyingTo
        });
        setShowAttachments(false);
        setReplyingTo(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const quickSendSampleImage = () => {
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    sendMessage(
      '',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      'image',
      { reply_to: replyingTo }
    );
    setShowAttachments(false);
    setReplyingTo(null);
  };

  // Submit Poll
  const handleSendPoll = (e) => {
    e.preventDefault();
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    if (!pollQuestion.trim()) return;
    const validOptions = pollOptions.filter((opt) => opt.trim());
    if (validOptions.length < 2) {
      showToast('Please add at least 2 options');
      return;
    }

    sendMessage('', null, 'poll', {
      poll_data: {
        question: pollQuestion.trim(),
        options: validOptions.map((text) => ({ text, votes: 0, voters: [] }))
      },
      reply_to: replyingTo
    });

    setPollQuestion('');
    setPollOptions(['Yes, definitely!', 'Maybe later', 'Need more details']);
    setShowPollModal(false);
    setReplyingTo(null);
    showToast('Poll created!');
  };

  // Send Location
  const handleSendLocation = (loc) => {
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    sendMessage('', null, 'location', {
      location_data: loc,
      reply_to: replyingTo
    });
    setShowLocationModal(false);
    setShowAttachments(false);
    setReplyingTo(null);
    showToast('Location shared!');
  };

  // Send Contact Card
  const handleSendContact = (contact) => {
    if (!canSendMessages) {
      showToast('Only admins can send messages to this group');
      return;
    }
    sendMessage('', null, 'contact', {
      contact_data: contact,
      reply_to: replyingTo
    });
    setShowContactModal(false);
    setShowAttachments(false);
    setReplyingTo(null);
    showToast(`Shared ${contact.name}'s contact!`);
  };

  const handleCopyText = (text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast('Message copied to clipboard');
      setActiveMessageActionId(null);
    }
  };

  const formatLastSeen = (timestamp) => {
    if (!timestamp) return 'last seen recently';
    try {
      const d = new Date(timestamp);
      const now = new Date();
      const diffMs = now - d;
      if (diffMs < 60000) return 'last seen just now';
      if (diffMs < 3600000) {
        const mins = Math.floor(diffMs / 60000);
        return `last seen ${mins} ${mins === 1 ? 'minute' : 'minutes'} ago`;
      }
      const isToday = d.toDateString() === now.toDateString();
      const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      if (isToday) return `last seen today at ${timeStr}`;
      return `last seen ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${timeStr}`;
    } catch (e) {
      return 'last seen recently';
    }
  };

  if (!activeChat) return null;

  const isContactOnline = Boolean(activeChat.is_online);

  // Filter messages if search is active
  const filteredMessages = (Array.isArray(messages) ? messages : []).filter((m) => {
    if (!inChatSearchQuery.trim()) return true;
    const q = inChatSearchQuery.toLowerCase();
    return (
      m.text?.toLowerCase().includes(q) ||
      m.poll_data?.question?.toLowerCase().includes(q) ||
      m.location_data?.title?.toLowerCase().includes(q) ||
      m.contact_data?.name?.toLowerCase().includes(q)
    );
  });

  const getWallpaperBackground = () => {
    if (chatWallpaper === 'dark_navy') return 'bg-[#0f1b24]';
    if (chatWallpaper === 'emerald') return 'bg-[#062e24]';
    if (chatWallpaper === 'sand') return 'bg-[#e5ddd5]';
    if (chatWallpaper === 'solid_black') return 'bg-[#000000]';
    return isDarkMode ? 'wa-doodle-dark' : 'wa-doodle-light';
  };

  return (
    <div
      className={`flex flex-col h-full relative overflow-hidden transition-colors duration-300 ${
        currentTheme?.isThemed
          ? `${currentTheme.bgBase} text-slate-100`
          : (isDarkMode ? 'bg-[#0b141a] text-[#e9edef]' : 'bg-[#efeae2] text-[#111b21]')
      }`}
    >
      {/* FULL BACKGROUND CHARACTER ARTWORK (ENTIRE CHAT CANVAS COVERAGE) */}
      {currentTheme?.isThemed && (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700 ease-out"
            style={{
              backgroundImage: `url(${currentTheme.characterWatermark || currentTheme.characterArt})`,
              opacity: wallpaperIntensity || 0.55,
              filter: 'contrast(1.1) saturate(1.08)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(180deg, rgba(11,20,26,0.78) 0%, rgba(11,20,26,0.48) 50%, rgba(11,20,26,0.92) 100%)`
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `radial-gradient(circle at 50% 60%, ${currentTheme.glowColor || 'rgba(56, 189, 248, 0.35)'}, transparent 65%)`
            }}
          />
        </div>
      )}

      {/* Top Header Bar */}
      <div
        className={`px-3 py-2.5 flex items-center justify-between border-b z-20 shadow-sm backdrop-blur-md sticky top-0 transition-all ${
          currentTheme?.isThemed
            ? currentTheme.headerBg
            : (isDarkMode ? 'bg-[#202c33] border-black/20 text-white' : 'bg-[#f0f2f5] border-gray-200 text-gray-900')
        }`}
      >
        <div className="flex items-center space-x-2 flex-1 min-w-0">
          <button
            onClick={() => setActiveChat(null)}
            className={`p-1 -ml-1 rounded-full transition-colors flex-shrink-0 ${
              isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-black'
            }`}
            title="Back to chats"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Clickable Profile & Info Header */}
          <div
            onClick={() => setShowProfileModal(true)}
            className="flex items-center space-x-2.5 cursor-pointer flex-1 min-w-0 py-1 px-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.99] transition-all"
            title="Click to view info & members"
          >
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-300 border border-black/10">
                <img
                  src={activeChat.avatar}
                  alt={activeChat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {isContactOnline && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25d366] rounded-full border border-white dark:border-[#202c33]" />
              )}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`font-semibold text-sm leading-tight truncate ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  {activeChat.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSecurityModal(true);
                  }}
                  className="p-0.5 rounded text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors shrink-0"
                  title="End-to-End Encrypted (AES-256-GCM) • Click to verify security code"
                >
                  <Lock className="w-3 h-3" />
                </button>
              </div>
              {activeChat.type === 'group' ? (
                <span className="text-[11px] text-[#00a884] dark:text-[#25d366] font-normal leading-none mt-0.5 truncate">
                  {activeChat.is_announcement
                    ? '📢 Announcement Group • Admin Broadcast'
                    : activeChat.member_count
                    ? `${activeChat.member_count} members`
                    : 'Priya, Aman, Sneha, You'}
                </span>
              ) : partnerTyping ? (
                <span className="text-[11px] text-[#00a884] dark:text-[#25d366] font-medium leading-none mt-0.5">
                  typing...
                </span>
              ) : isContactOnline ? (
                <span className="text-[11px] text-emerald-400 font-medium leading-none mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>online</span>
                </span>
              ) : (
                <span className="text-[11px] text-gray-500 dark:text-gray-400 font-normal leading-none mt-0.5">
                  {formatLastSeen(activeChat.last_seen)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={`flex items-center space-x-2 flex-shrink-0 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          {currentTheme?.isThemed && (
            <button
              onClick={() => setShowWallpaperControls(!showWallpaperControls)}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                showWallpaperControls
                  ? 'bg-white/20 text-white border-white/40'
                  : 'bg-black/30 border-white/15 text-slate-300 hover:bg-white/10'
              }`}
              title="Adjust Character Wallpaper Prominence"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-mono">{Math.round((wallpaperIntensity || 0.55) * 100)}%</span>
            </button>
          )}
          <button
            onClick={() => setShowInChatSearch(!showInChatSearch)}
            className="p-1.5 hover:text-[#00a884] rounded-full transition-colors"
            title="Search in conversation"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => startCall(activeChat.name, activeChat.avatar, 'audio', activeChat)}
            className="p-1.5 hover:text-[#00a884] rounded-full transition-colors"
            title="Audio Call"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            onClick={() => startCall(activeChat.name, activeChat.avatar, 'video', activeChat)}
            className="p-1.5 hover:text-[#00a884] rounded-full transition-colors"
            title="Video Call"
          >
            <Video className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowProfileModal(true)}
            className="p-1.5 hover:text-black dark:hover:text-white rounded-full transition-colors"
            title="More Options / Info"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Wallpaper Intensity Controls Bar inside chat */}
      {showWallpaperControls && currentTheme?.isThemed && (
        <div className="z-20 px-4 py-2 bg-slate-950/90 border-b border-white/15 backdrop-blur-md flex items-center justify-between gap-3 text-xs animate-fadeIn">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] text-slate-300 font-medium shrink-0 flex items-center gap-1">
              <span>{currentTheme.elementIcon}</span>
              <span>Wallpaper:</span>
            </span>
            <input
              type="range"
              min="0.15"
              max="0.85"
              step="0.05"
              value={wallpaperIntensity || 0.55}
              onChange={(e) => setWallpaperIntensity(parseFloat(e.target.value))}
              className="w-28 sm:w-36 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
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

      {/* In-Chat Search Bar */}
      {showInChatSearch && (
        <div
          className={`px-4 py-2 flex items-center space-x-2 border-b z-20 transition-all ${
            isDarkMode ? 'bg-[#182229] border-white/5' : 'bg-white border-gray-200 shadow-sm'
          }`}
        >
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search messages..."
            value={inChatSearchQuery}
            onChange={(e) => setInChatSearchQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-xs outline-none"
          />
          {inChatSearchQuery && (
            <span className="text-[10px] text-gray-400">
              {filteredMessages.length} found
            </span>
          )}
          <button
            onClick={() => {
              setShowInChatSearch(false);
              setInChatSearchQuery('');
            }}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Messages Canvas with Wallpaper */}
      <div
        className={`flex-1 overflow-y-auto px-4 py-3 space-y-2.5 transition-colors ${getWallpaperBackground()}`}
        onClick={() => setActiveMessageActionId(null)}
      >
        {/* Date separator pill */}
        <div className="flex justify-center my-2">
          <span
            className={`text-[11px] font-medium px-3 py-1 rounded-md shadow-sm border ${
              isDarkMode
                ? 'bg-[#182229] text-gray-300 border-white/5'
                : 'bg-white text-gray-700 border-gray-200'
            }`}
          >
            Today
          </span>
        </div>

        {/* Authentic WhatsApp End-to-End Encryption Banner */}
        <div
          onClick={() => setShowSecurityModal(true)}
          className="flex justify-center my-3 cursor-pointer group select-none"
        >
          <div
            className={`max-w-[340px] px-3.5 py-2.5 rounded-2xl border text-center shadow-lg backdrop-blur-md transition-all group-hover:scale-[1.02] ${
              isDarkMode
                ? 'bg-[#182229]/90 border-amber-500/25 text-amber-200/90 shadow-black/40'
                : 'bg-amber-50/90 border-amber-300/40 text-amber-900 shadow-amber-900/5'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-amber-400 mb-0.5">
              <Lock className="w-3.5 h-3.5" />
              <span>End-to-End Encrypted</span>
            </div>
            <p className="text-[10px] leading-relaxed opacity-85">
              Messages and calls are end-to-end encrypted. No one outside of this chat, not even SUTRAA, can read or listen to them. Tap to verify.
            </p>
          </div>
        </div>

        {/* Messages List */}
        {filteredMessages.map((msg) => {
          const isMe = msg.sender_id === 'me';
          const time = new Date(msg.created_at || Date.now()).toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit'
          });

          const isActionOpen = activeMessageActionId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex flex-col relative group ${isMe ? 'items-end' : 'items-start'} my-1.5`}
            >
              {/* Message Context Options & Reactions Floating Bar on Hover/Tap */}
              {isActionOpen && (
                <div
                  className={`absolute -top-11 ${
                    isMe ? 'right-0' : 'left-0'
                  } z-30 flex items-center space-x-1 p-1 rounded-full shadow-2xl border animate-slideDown ${
                    isDarkMode ? 'bg-[#202c33] border-white/10 text-white' : 'bg-white border-gray-200 text-gray-800'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Emoji Quick Reactions */}
                  {REACTION_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => {
                        reactToMessage(msg.id, emoji);
                        setActiveMessageActionId(null);
                      }}
                      className="w-7 h-7 text-sm hover:scale-125 transition-transform flex items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      {emoji}
                    </button>
                  ))}

                  <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />

                  {/* Reply Button */}
                  <button
                    onClick={() => {
                      setReplyingTo({
                        id: msg.id,
                        sender_name: isMe ? 'You' : msg.sender_name || activeChat.name,
                        text: msg.text || (msg.media_type === 'image' ? 'Photo' : msg.media_type)
                      });
                      setActiveMessageActionId(null);
                    }}
                    title="Reply"
                    className="p-1.5 hover:text-[#00a884] rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <CornerUpLeft className="w-4 h-4" />
                  </button>

                  {/* Star Button */}
                  <button
                    onClick={() => {
                      starMessage(msg.id);
                      setActiveMessageActionId(null);
                      showToast(msg.is_starred ? 'Message unstarred' : 'Message starred ⭐');
                    }}
                    title="Star message"
                    className="p-1.5 hover:text-amber-400 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        msg.is_starred ? 'fill-amber-400 text-amber-400' : ''
                      }`}
                    />
                  </button>

                  {/* Copy Button */}
                  {msg.text && (
                    <button
                      onClick={() => handleCopyText(msg.text)}
                      title="Copy text"
                      className="p-1.5 hover:text-blue-500 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={() => {
                      deleteMessage(msg.id);
                      setActiveMessageActionId(null);
                      showToast('Message deleted');
                    }}
                    title="Delete message"
                    className="p-1.5 hover:text-red-500 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              )}

              {/* Message Bubble Container */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMessageActionId(isActionOpen ? null : msg.id);
                }}
                className={`max-w-[82%] rounded-2xl px-3.5 py-2 shadow-sm relative text-[14px] leading-relaxed break-words cursor-pointer transition-shadow hover:shadow-md ${
                  isMe
                    ? currentTheme?.isThemed
                      ? `${currentTheme.chipActive} rounded-tr-none ring-1 ring-white/20 shadow-md backdrop-blur-md`
                      : (isDarkMode ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' : 'bg-[#d9fdd3] text-[#111b21] rounded-tr-none border border-emerald-100')
                    : currentTheme?.isThemed
                    ? `${currentTheme.bgCard} text-slate-100 border rounded-tl-none ring-1 ring-black/40 backdrop-blur-md`
                    : (isDarkMode ? 'bg-[#202c33] text-[#e9edef] rounded-tl-none' : 'bg-white text-[#111b21] rounded-tl-none border border-gray-100')
                }`}
              >
                {/* Group Sender Name */}
                {activeChat.type === 'group' && !isMe && (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block mb-1">
                    {msg.sender_name ||
                      (msg.sender_id === 'u_priya'
                        ? 'Priya Sharma'
                        : msg.sender_id === 'u_aman'
                        ? 'Aman Kumar'
                        : msg.sender_id === 'u_rahul'
                        ? 'Rahul Mehta'
                        : msg.sender_id === 'u_sneha'
                        ? 'Sneha Das'
                        : 'Member')}
                  </span>
                )}

                {/* Quoted Reply Banner inside bubble */}
                {msg.reply_to && (
                  <div
                    className={`mb-2 p-2 rounded-lg border-l-4 text-xs select-none ${
                      isMe
                        ? 'bg-black/15 border-[#25d366]'
                        : isDarkMode
                        ? 'bg-black/30 border-[#00a884]'
                        : 'bg-emerald-50/80 border-[#00a884]'
                    }`}
                  >
                    <span className="font-bold text-[#00a884] dark:text-[#25d366] block text-[11px]">
                      {msg.reply_to.sender_name}
                    </span>
                    <span className="truncate block opacity-85 text-[11px]">
                      {msg.reply_to.text}
                    </span>
                  </div>
                )}

                {/* Media Image if present */}
                {msg.media_type === 'image' && msg.media_url && (
                  <div className="relative mb-1 rounded-xl overflow-hidden max-w-xs group">
                    <img
                      src={msg.media_url}
                      alt="Shared media"
                      className="w-full h-auto object-cover rounded-xl"
                    />
                  </div>
                )}

                {/* Interactive Poll Component */}
                {msg.media_type === 'poll' && msg.poll_data && (
                  <div className="min-w-[240px] max-w-sm py-1">
                    <div className="flex items-center space-x-1.5 mb-2">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#00a884] text-white">
                        POLL
                      </span>
                      <h4 className="font-semibold text-sm">{msg.poll_data.question}</h4>
                    </div>

                    <div className="space-y-2 mb-2">
                      {(msg.poll_data.options || []).map((opt, idx) => {
                        const totalVotes = msg.poll_data.options.reduce(
                          (acc, o) => acc + (o.votes || 0),
                          0
                        );
                        const percent =
                          totalVotes > 0
                            ? Math.round(((opt.votes || 0) / totalVotes) * 100)
                            : 0;
                        const hasVoted = (opt.voters || []).includes('me');

                        return (
                          <div
                            key={idx}
                            onClick={(e) => {
                              e.stopPropagation();
                              votePoll(msg.id, idx);
                            }}
                            className={`w-full text-left p-2.5 rounded-xl border relative overflow-hidden transition-all cursor-pointer ${
                              hasVoted
                                ? 'border-[#00a884] bg-[#00a884]/15 font-medium'
                                : isDarkMode
                                ? 'border-white/10 hover:border-white/20 bg-white/5'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <div
                              className="absolute left-0 top-0 bottom-0 bg-[#00a884]/20 transition-all duration-300 pointer-events-none"
                              style={{ width: `${percent}%` }}
                            />
                            <div className="relative flex items-center justify-between text-xs z-10">
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                                    hasVoted
                                      ? 'bg-[#00a884] border-[#00a884] text-white font-bold'
                                      : 'border-gray-400'
                                  }`}
                                >
                                  {hasVoted && '✓'}
                                </span>
                                <span>{opt.text}</span>
                              </div>
                              <span className="font-semibold text-[11px] opacity-80">
                                {opt.votes || 0} ({percent}%)
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-gray-400 italic">Tap an option to vote</p>
                  </div>
                )}

                {/* Location Card */}
                {msg.media_type === 'location' && msg.location_data && (
                  <div className="min-w-[220px] max-w-xs py-1">
                    <div className="h-28 w-full bg-emerald-900/30 relative flex items-center justify-center overflow-hidden rounded-lg mb-2">
                      <img
                        src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80"
                        alt="Map"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/25" />
                      <div className="absolute w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg animate-bounce">
                        <MapPin className="w-5 h-5 fill-current" />
                      </div>
                    </div>
                    <h5 className="font-bold text-xs">{msg.location_data.title}</h5>
                    <p className="text-[11px] text-gray-400 truncate mb-2">
                      {msg.location_data.address}
                    </p>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(
                        msg.location_data.address
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center space-x-1 text-xs font-semibold text-[#00a884] hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Contact Card */}
                {msg.media_type === 'contact' && msg.contact_data && (
                  <div className="min-w-[230px] p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={msg.contact_data.avatar}
                        alt={msg.contact_data.name}
                        className="w-10 h-10 rounded-full object-cover border border-black/10"
                      />
                      <div>
                        <p className="text-xs font-bold">{msg.contact_data.name}</p>
                        <p className="text-[11px] text-gray-400 font-mono">
                          {msg.contact_data.phone}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        createNewChat({
                          name: msg.contact_data.name,
                          phone: msg.contact_data.phone,
                          avatar: msg.contact_data.avatar,
                          type: 'direct'
                        });
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-[#00a884] text-white rounded-lg shadow-sm"
                    >
                      Message
                    </button>
                  </div>
                )}

                {/* Voice Note Audio Player with waveform & speed toggle */}
                {msg.media_type === 'audio' && (
                  <div className="flex items-center space-x-3 py-1.5 min-w-[220px]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlayAudio(msg.id);
                      }}
                      className="w-9 h-9 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-sm flex-shrink-0"
                    >
                      {playingAudioId === msg.id ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <div className="flex-1 flex flex-col justify-center">
                      {/* Waveform lines */}
                      <div className="flex items-center space-x-1 h-5">
                        {[40, 70, 30, 90, 60, 80, 45, 95, 30, 75, 50, 85].map((h, i) => (
                          <div
                            key={i}
                            className={`w-1 rounded-full transition-all duration-200 ${
                              playingAudioId === msg.id &&
                              (audioProgress[msg.id] || 0) >= (i / 12) * 100
                                ? 'bg-[#00a884]'
                                : 'bg-gray-400/50'
                            }`}
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1">
                        {playingAudioId === msg.id
                          ? `0:0${Math.floor(((audioProgress[msg.id] || 0) / 100) * 8)}`
                          : msg.text || '0:08'}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        cycleVoiceSpeed();
                      }}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/10 dark:bg-white/10 hover:bg-black/20"
                    >
                      {voiceSpeed}
                    </button>
                  </div>
                )}

                {/* Normal Text Body */}
                {msg.media_type !== 'audio' &&
                  msg.media_type !== 'poll' &&
                  msg.media_type !== 'location' &&
                  msg.media_type !== 'contact' &&
                  msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}

                {/* Timestamp, Star icon & Double Ticks */}
                <div
                  className={`flex items-center justify-end space-x-1 mt-1 text-[10px] float-right ml-3 select-none ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  {msg.is_starred && (
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                  )}
                  <span>{time}</span>
                  {isMe &&
                    (msg.status === 'read' ? (
                      <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-gray-400" />
                    ))}
                </div>

                {/* Reaction Badges Row */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      // Clicking reaction toggles it
                      reactToMessage(msg.id, msg.reactions[0].emoji);
                    }}
                    className={`absolute -bottom-2.5 ${
                      isMe ? 'right-2' : 'left-2'
                    } flex items-center space-x-1 bg-white dark:bg-[#202c33] px-2 py-0.5 rounded-full border border-black/10 dark:border-white/10 shadow text-xs z-10 cursor-pointer`}
                  >
                    {msg.reactions.map((r, i) => (
                      <span key={i} className="flex items-center space-x-0.5">
                        <span>{r.emoji}</span>
                        {r.count > 1 && (
                          <span className="text-[10px] font-semibold text-gray-500">
                            {r.count}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {partnerTyping && (
          <div className="flex items-center space-x-2 text-xs text-gray-500 italic">
            <span className="animate-pulse">{activeChat.name} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Replying Banner above input */}
      {replyingTo && (
        <div
          className={`mx-2 mb-1 px-3 py-2 rounded-xl flex items-center justify-between border-l-4 border-[#00a884] shadow-sm animate-slideDown z-20 ${
            isDarkMode
              ? 'bg-[#202c33] text-white border border-white/5'
              : 'bg-white text-gray-900 border border-gray-200'
          }`}
        >
          <div className="flex flex-col min-w-0 pr-2">
            <span className="text-xs font-bold text-[#00a884] dark:text-[#25d366]">
              Replying to {replyingTo.sender_name}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {replyingTo.text}
            </span>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="p-1 rounded-full text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Attachment popup sheet */}
      {showAttachments && (
        <div
          className={`absolute bottom-16 left-3 right-3 p-4 rounded-2xl shadow-2xl border z-30 grid grid-cols-4 gap-3 animate-slideDown ${
            isDarkMode ? 'bg-[#202c33] border-gray-700/60' : 'bg-white border-gray-200'
          }`}
        >
          {/* Document */}
          <label className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 cursor-pointer">
            <FileText className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Document</span>
            <input type="file" className="hidden" />
          </label>

          {/* Camera */}
          <label className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 hover:bg-pink-500/20 cursor-pointer">
            <Camera className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Camera</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {/* Gallery */}
          <label className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer">
            <ImageIcon className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Gallery</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {/* Poll */}
          <button
            type="button"
            onClick={() => {
              setShowAttachments(false);
              setShowPollModal(true);
            }}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 cursor-pointer"
          >
            <BarChart2 className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Poll</span>
          </button>

          {/* Location */}
          <button
            type="button"
            onClick={() => {
              setShowAttachments(false);
              setShowLocationModal(true);
            }}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-emerald-500/10 text-[#00a884] hover:bg-emerald-500/20"
          >
            <MapPin className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Location</span>
          </button>

          {/* Contact */}
          <button
            type="button"
            onClick={() => {
              setShowAttachments(false);
              setShowContactModal(true);
            }}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/20"
          >
            <UserCheck className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Contact</span>
          </button>

          {/* Audio */}
          <button
            type="button"
            onClick={() => {
              sendMessage('🎙️ Shared audio track', null, 'audio');
              setShowAttachments(false);
            }}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20"
          >
            <Headphones className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Audio</span>
          </button>

          {/* Sunset Photo */}
          <button
            type="button"
            onClick={quickSendSampleImage}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
          >
            <ImageIcon className="w-5 h-5 mb-1" />
            <span className="text-[11px] font-medium">Photo</span>
          </button>
        </div>
      )}

      {/* Quick Emojis bar */}
      {showEmojis && (
        <div
          className={`px-3 py-2 border-t flex space-x-3 overflow-x-auto text-xl z-20 ${
            isDarkMode ? 'bg-[#202c33] border-gray-700' : 'bg-white border-gray-200'
          }`}
        >
          {['😄', '😍', '🎉', '👍', '🔥', '❤️', '👏', '😂', '🙌', '✨', '👋', '☕', '🌸', '🚀'].map(
            (emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  setInputMessage((prev) => prev + emoji);
                }}
                className="hover:scale-125 transition-transform"
              >
                {emoji}
              </button>
            )
          )}
        </div>
      )}

      {/* Bottom Input Bar or Locked Banner */}
      {!canSendMessages ? (
        <div
          className={`py-3.5 px-4 flex items-center justify-center space-x-2 text-center text-xs font-medium border-t z-20 transition-colors ${
            isDarkMode ? 'bg-[#111b21] text-gray-400 border-white/5' : 'bg-[#f0f2f5] text-gray-600 border-gray-200'
          }`}
        >
          <Lock className="w-4 h-4 text-[#00a884] flex-shrink-0" />
          <span>
            {isAnnouncementGroup
              ? 'Only community admins & co-admins can send messages'
              : 'Only admins & co-admins can send messages to this group'}
          </span>
        </div>
      ) : (
        <div
          className={`p-2 flex flex-col z-20 transition-colors ${
            isDarkMode ? 'bg-[#111b21]' : 'bg-[#f0f2f5]'
          }`}
        >
          {/* Admin / Co-Admin Messaging Mode Pill */}
          {activeChat?.type === 'group' && onlyAdminsCanSend && (
            <div className="mb-1.5 self-center flex items-center space-x-1.5 text-[11px] font-medium text-[#00a884] dark:text-[#25d366] bg-emerald-500/10 px-3 py-0.5 rounded-full border border-emerald-500/20">
              <Lock className="w-3 h-3" />
              <span>
                {myRole === 'co_admin'
                  ? '🎖️ Co-Admin mode: Managing messages on behalf of Admin'
                  : '📢 Admin messaging mode: Only admins & co-admins can send'}
              </span>
            </div>
          )}

          <div className="flex items-center space-x-2 w-full">
            {!isRecording ? (
              <>
                {/* Pill input container */}
                <div
                  className={`flex-1 rounded-full px-3 py-1.5 flex items-center space-x-2 border transition-colors ${
                    isDarkMode
                      ? 'bg-[#202c33] border-gray-700/40 text-white'
                      : 'bg-white border-gray-200 text-gray-900 shadow-sm'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setShowEmojis(!showEmojis)}
                    className="text-gray-400 hover:text-[#00a884]"
                  >
                    <Smile className="w-5 h-5" />
                  </button>

                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSend(e);
                    }}
                    className={`flex-1 bg-transparent text-sm outline-none ${
                      isDarkMode ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowAttachments(!showAttachments)}
                    className="text-gray-400 hover:text-[#00a884]"
                  >
                    <Paperclip className="w-5 h-5 rotate-45" />
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-gray-400 hover:text-[#00a884]"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                </div>

                {/* Mic / Send Button */}
                {inputMessage.trim() ? (
                  <button
                    onClick={handleSend}
                    className={`w-11 h-11 active:scale-95 rounded-full flex items-center justify-center text-white shadow-md transition-transform flex-shrink-0 ${
                      currentTheme?.isThemed ? currentTheme.fabBg : 'bg-[#00a884] hover:bg-[#008f6f]'
                    }`}
                  >
                    <Send className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={handleStartRecording}
                    className="w-11 h-11 bg-[#00a884] hover:bg-[#008f6f] active:scale-95 rounded-full flex items-center justify-center text-white shadow-md transition-transform flex-shrink-0"
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                )}
              </>
            ) : (
              <div
                className={`flex-1 rounded-full px-4 py-2 flex items-center justify-between ${
                  isDarkMode ? 'bg-[#202c33]' : 'bg-white shadow-sm border border-gray-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                  <span className="text-sm font-medium text-red-500">
                    Recording {formatDuration(recordDuration)}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleStopRecording(false)}
                    className="px-3 py-1 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleStopRecording(true)}
                    className="w-9 h-9 bg-[#00a884] rounded-full flex items-center justify-center text-white shadow"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Poll Creation Modal */}
      {showPollModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl animate-scaleIn ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <BarChart2 className="w-5 h-5 text-[#00a884]" />
                <h3 className="font-bold text-base">Create a Poll</h3>
              </div>
              <button
                onClick={() => setShowPollModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendPoll} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ask a question..."
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  className={`w-full mt-1 px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#00a884] ${
                    isDarkMode
                      ? 'bg-[#111b21] border border-white/10 text-white'
                      : 'bg-gray-100 border border-gray-200 text-gray-900'
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase">
                  Options *
                </label>
                <div className="space-y-2 mt-1">
                  {pollOptions.map((opt, i) => (
                    <div key={i} className="flex items-center space-x-1.5">
                      <input
                        type="text"
                        required
                        placeholder={`Option ${i + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const updated = [...pollOptions];
                          updated[i] = e.target.value;
                          setPollOptions(updated);
                        }}
                        className={`flex-1 px-3 py-1.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#00a884] ${
                          isDarkMode
                            ? 'bg-[#111b21] border border-white/10 text-white'
                            : 'bg-gray-100 border border-gray-200 text-gray-900'
                        }`}
                      />
                      {pollOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setPollOptions(pollOptions.filter((_, idx) => idx !== i))}
                          className="p-1 text-red-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {pollOptions.length < 5 && (
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, ''])}
                    className="mt-2 text-xs text-[#00a884] font-semibold flex items-center space-x-1 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add option</span>
                  </button>
                )}
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPollModal(false)}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gray-500/20 text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-xl text-xs font-semibold shadow"
                >
                  Create Poll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Location Picker Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl animate-scaleIn ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-red-500" />
                <h3 className="font-bold text-base">Share Location</h3>
              </div>
              <button
                onClick={() => setShowLocationModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-400 mb-3">
              Select your current location or a nearby landmark to send:
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {SAMPLE_LOCATIONS.map((loc, i) => (
                <div
                  key={i}
                  onClick={() => handleSendLocation(loc)}
                  className={`p-2.5 rounded-xl border flex items-center space-x-3 cursor-pointer transition-colors ${
                    isDarkMode
                      ? 'border-white/10 hover:bg-white/5'
                      : 'border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{loc.title}</p>
                    <p className="text-[11px] text-gray-400 truncate">{loc.address}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contact Share Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl animate-scaleIn ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-cyan-500" />
                <h3 className="font-bold text-base">Share Contact</h3>
              </div>
              <button
                onClick={() => setShowContactModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-400 mb-3">
              Select a contact to share in this chat:
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {PRESET_CONTACTS.map((c, i) => (
                <div
                  key={i}
                  onClick={() => handleSendContact(c)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                    isDarkMode
                      ? 'border-white/10 hover:bg-white/5'
                      : 'border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold">{c.name}</p>
                      <p className="text-[11px] text-gray-400 font-mono">{c.phone}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#00a884]">Share</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full WhatsApp-Style Profile & Information Modal */}
      <ChatProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      {/* End-to-End Encryption Verification Modal */}
      {showSecurityModal && (
        <SecurityCodeModal
          contact={activeChat}
          currentUser={currentUser}
          isDarkMode={isDarkMode}
          onClose={() => setShowSecurityModal(false)}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-16 left-1/2 transform -translate-x-1/2 z-50 bg-[#111b21] text-white px-4 py-2 rounded-full shadow-2xl border border-white/10 text-xs font-medium flex items-center space-x-2 animate-bounce">
          <Check className="w-4 h-4 text-[#25d366]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
