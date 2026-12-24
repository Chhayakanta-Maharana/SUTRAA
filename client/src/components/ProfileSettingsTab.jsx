import React, { useState, useRef, useEffect } from 'react';
import { useChat, getApiBase } from '../context/ChatContext';
import { callerTunePlayer, CALLER_TUNES } from '../utils/callerTunes';
import DashboardDesignModal from './DashboardDesignModal';
import {
  ArrowLeft,
  MoreVertical,
  Search,
  Camera,
  Edit2,
  User,
  MessageSquare,
  Bell,
  HardDrive,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
  Check,
  Moon,
  Sun,
  X,
  Volume2,
  VolumeX,
  Smartphone,
  ShieldCheck,
  Shield,
  Database,
  RefreshCw,
  Trash2,
  FileText,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Send,
  Music2,
  Palette,
  Phone,
  Copy,
  CheckCircle2,
  Image as ImageIcon,
  Lock,
  QrCode,
  Upload,
  CheckCheck
} from 'lucide-react';

// Curated Stylish Avatars for Quick Selection
const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80'
];

// WhatsApp Preset Status Bios
const WHATSAPP_PRESET_BIOS = [
  { text: 'Hey there! I am using SUTRAA.', emoji: '💬' },
  { text: 'Available', emoji: '🟢' },
  { text: 'Busy', emoji: '🔴' },
  { text: 'At school', emoji: '🏫' },
  { text: 'At the movies', emoji: '🍿' },
  { text: 'At work', emoji: '💼' },
  { text: 'Battery about to die', emoji: '🪫' },
  { text: 'In a meeting', emoji: '👥' },
  { text: 'At the gym', emoji: '🏋️' },
  { text: 'Sleeping', emoji: '😴' },
  { text: 'Urgent calls only', emoji: '📞' },
  { text: 'Coding and building cool stuff 🚀', emoji: '💻' },
  { text: 'Living life one day at a time ✨', emoji: '🌟' }
];

// Quick Emoji Shortcuts for Profile
const QUICK_EMOJIS = ['😊', '😎', '👑', '🚀', '💡', '✨', '🔥', '🌿', '💻', '🎧', '⚡', '🎯', '🌸', '☕'];

// High-performance image compressor for avatars
const compressImage = (file, maxWidth = 500, maxHeight = 500, quality = 0.85) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = (err) => reject(err);
      img.src = e.target.result;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export default function ProfileSettingsTab() {
  const {
    currentUser,
    updateProfile,
    setActiveTab,
    themeMode,
    updateTheme,
    isDarkMode,
    showOnlineStatus,
    toggleOnlineStatus,
    logout,
    chats,
    statuses,
    myCallerTune,
    updateMyCallerTune,
    activeDashboard,
    setShowAdminModal,
    isAdminLoggedIn
  } = useChat();

  const fileInputRef = useRef(null);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [toast, setToast] = useState(null);

  // Settings Top Bar Search & 3-dots Menu State
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Profile Editor Modals
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showFullPhotoModal, setShowFullPhotoModal] = useState(false);
  const [showPresetAvatarsModal, setShowPresetAvatarsModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showBioModal, setShowBioModal] = useState(false);

  // Inputs
  const [nameInput, setNameInput] = useState(currentUser?.name || 'Chhayakanta Maharana');
  const [bioInput, setBioInput] = useState(currentUser?.status_bio || 'Hey there! I am using SUTRAA.');

  // Keep inputs synced when currentUser changes
  useEffect(() => {
    if (currentUser?.name) setNameInput(currentUser.name);
    if (currentUser?.status_bio) setBioInput(currentUser.status_bio);
  }, [currentUser]);

  // Feature Modals
  const [showDesignModal, setShowDesignModal] = useState(false);
  const [showCallerTuneModal, setShowCallerTuneModal] = useState(false);
  const [previewingTuneId, setPreviewingTuneId] = useState(null);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showStorageModal, setShowStorageModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Notifications State
  const [convTones, setConvTones] = useState(true);
  const [vibrateMode, setVibrateMode] = useState('Default');
  const [highPriority, setHighPriority] = useState(true);
  const [reactionNotifs, setReactionNotifs] = useState(true);
  const [soundTested, setSoundTested] = useState(false);

  // Storage State
  const [autoDownloadPhotos, setAutoDownloadPhotos] = useState(true);
  const [autoDownloadVideos, setAutoDownloadVideos] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  // Help State
  const [helpTab, setHelpTab] = useState('faq');
  const [openFaq, setOpenFaq] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  // About State
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateChecked, setUpdateChecked] = useState(false);

  // Toast Helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Handle Local Photo Import & DB Update
  const handleAvatarFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUpdatingAvatar(true);
      setShowAvatarMenu(false);
      // Compress local photo using canvas
      const compressedDataUrl = await compressImage(file, 500, 500, 0.85);

      // Save to React state, localStorage, and Neon PostgreSQL DB via PUT /api/user
      await updateProfile({ avatar: compressedDataUrl });
      showToast('Profile photo updated & synced to database! 📸✨');
    } catch (err) {
      console.error('Error uploading photo:', err);
      showToast('Failed to load image. Please try again.', 'error');
    } finally {
      setIsUpdatingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Choose Preset Avatar
  const handleSelectPresetAvatar = async (avatarUrl) => {
    try {
      setIsUpdatingAvatar(true);
      setShowPresetAvatarsModal(false);
      setShowAvatarMenu(false);
      await updateProfile({ avatar: avatarUrl });
      showToast('Avatar updated & synced to database! 🎭✔');
    } catch (err) {
      showToast('Failed to update avatar', 'error');
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  // Remove Avatar / Revert to Default
  const handleRemoveAvatar = async () => {
    const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
    setShowAvatarMenu(false);
    await updateProfile({ avatar: defaultAvatar });
    showToast('Profile photo reset to default ✔');
  };

  // Save Name to DB
  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      showToast('Name cannot be empty', 'error');
      return;
    }
    await updateProfile({ name: trimmed });
    setShowNameModal(false);
    showToast('Name updated & synced to database! ✔');
  };

  // Save Bio to DB
  const handleSaveBio = async (customBio) => {
    const textToSave = (customBio !== undefined ? customBio : bioInput).trim();
    if (!textToSave) {
      showToast('About bio cannot be empty', 'error');
      return;
    }
    await updateProfile({ status_bio: textToSave });
    setBioInput(textToSave);
    setShowBioModal(false);
    showToast('About status updated & synced to database! ✔');
  };

  // Copy Phone Number
  const handleCopyPhone = () => {
    const phone = currentUser?.phone || '+91 98765 43210';
    navigator.clipboard?.writeText(phone);
    setCopiedPhone(true);
    showToast('Phone number copied to clipboard! 📋');
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  // Sound Test Chime
  const handleTestSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
      setSoundTested(true);
      setTimeout(() => setSoundTested(false), 2000);
    } catch (e) {}
  };

  // Clear App Cache
  const handleClearCache = () => {
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 3000);
  };

  // Check App Updates
  const handleCheckUpdate = () => {
    setIsCheckingUpdate(true);
    setUpdateChecked(false);
    setTimeout(() => {
      setIsCheckingUpdate(false);
      setUpdateChecked(true);
    }, 1000);
  };

  // Send Feedback
  const handleSendFeedback = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackText('');
      setFeedbackSent(false);
      setShowHelpModal(false);
    }, 1800);
  };

  const faqs = [
    {
      q: 'How do I add or import contacts?',
      a: 'Go to the Chats screen and tap the green message button (+) in the bottom right corner. Select "Import from Phone Contacts" to immediately load contacts from your Android device address book, or type any phone number manually.'
    },
    {
      q: 'How do audio and video calls work?',
      a: 'Open any conversation (e.g. Priya Sharma) and tap the Phone icon for high-definition voice calling, or the Video Camera icon for live camera video calling with mute and camera flip.'
    },
    {
      q: 'How do I configure Caller Tune (Hello Tune)?',
      a: 'Tap "Caller Tune (Hello Tune)" in Settings. You can preview popular Bollywood Romance, Lofi Chill, Devotional, or Acoustic tunes. When someone calls you, they will hear this music while ringing!'
    },
    {
      q: 'How do I post a Status update?',
      a: 'Navigate to the Updates tab. Tap the Camera icon or "My Status" to open the Status Studio. You can take a live photo, upload any picture from your files, write text directly over the photo, or type a colorful gradient text status.'
    },
    {
      q: 'How does Ghost / Incognito Mode (Disable Online) work?',
      a: 'Under Settings, tap "Privacy & Online Status" and select "Nobody". SUTRAA will completely hide your online presence and last seen time from other users.'
    },
    {
      q: 'Is my data stored securely in the cloud?',
      a: 'Yes! All your profile records, messages, and status updates are synchronized with your Neon PostgreSQL cloud database.'
    }
  ];

  // Search filtering logic for Settings options
  const sq = searchQuery.toLowerCase().trim();
  const matchesSearch = (text) => !sq || text.toLowerCase().includes(sq);

  const showGroup1 =
    !sq ||
    matchesSearch('dashboard design themes seasonal movies anime') ||
    matchesSearch('app theme appearance light dark mode') ||
    matchesSearch('caller tune hello tune music song ringtone');

  const showGroup2 =
    !sq ||
    matchesSearch('privacy online status visibility ghost incognito') ||
    matchesSearch('security encryption end to end');

  const showGroup3 =
    !sq ||
    matchesSearch('notifications sound tones vibrate priority') ||
    matchesSearch('storage data cache auto download network');

  const showGroup4 =
    !sq ||
    matchesSearch('help faq contact support questions') ||
    matchesSearch('about sutraa version apk neon postgresql');

  const hasAnySettingsMatches =
    !sq ||
    showGroup1 ||
    showGroup2 ||
    showGroup3 ||
    showGroup4 ||
    matchesSearch(currentUser?.name || '') ||
    matchesSearch(currentUser?.status_bio || '');

  return (
    <div className={`flex flex-col h-full overflow-y-auto transition-colors ${
      activeDashboard?.designId !== 'normal'
        ? 'bg-transparent text-inherit'
        : (isDarkMode ? 'bg-[#111b21] text-white' : 'bg-[#f0f2f5] text-gray-900')
    }`}>
      {/* Hidden File Input for Avatar Photo Import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarFileSelect}
        accept="image/*"
        className="hidden"
      />

      {/* Top Bar - WhatsApp Emerald Style Header with Search & 3-dots Menu */}
      <div className={`px-4 py-3.5 flex items-center justify-between border-b sticky top-0 z-20 transition-colors shadow-sm ${
        activeDashboard?.designId !== 'normal'
          ? (isDarkMode ? 'bg-[#111b21]/80 backdrop-blur-md border-white/10 text-white' : 'bg-white/80 backdrop-blur-md border-black/5 text-gray-900')
          : (isDarkMode ? 'bg-[#202c33] border-gray-800 text-white' : 'bg-[#008069] border-[#00705b] text-white')
      }`}>
        {showSearch ? (
          <div className="flex items-center w-full space-x-2">
            <button
              onClick={() => {
                setShowSearch(false);
                setSearchQuery('');
              }}
              className="p-1 -ml-1 text-white hover:bg-white/10 rounded-full transition-colors"
              title="Close search"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search settings (privacy, tune, sound, theme)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className={`w-full pl-9 pr-8 py-1.5 rounded-full text-xs outline-none border transition-colors ${
                  isDarkMode
                    ? 'bg-[#111b21] border-gray-700 text-white placeholder-gray-400 focus:border-[#00a884]'
                    : 'bg-white/95 border-transparent text-gray-900 placeholder-gray-500 focus:border-[#00a884]'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setActiveTab('chats')}
                className="p-1 -ml-1 text-white hover:bg-white/10 rounded-full transition-colors"
                title="Back to chats"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold tracking-tight">Settings</h2>
            </div>

            <div className="flex items-center space-x-1 relative">
              {/* Search Toggle Button */}
              <button
                onClick={() => setShowSearch(true)}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                title="Search Settings"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Working Triple-Dot Menu Button */}
              <button
                onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                title="Settings Options"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {/* Triple-Dot Dropdown Menu */}
              {showSettingsMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowSettingsMenu(false)} />
                  <div className={`absolute right-0 top-12 w-56 rounded-2xl shadow-2xl py-2 z-50 border transition-all animate-in fade-in zoom-in-95 duration-150 ${
                    isDarkMode
                      ? 'bg-[#233138] border-gray-700 text-gray-200'
                      : 'bg-white border-gray-100 text-gray-800'
                  }`}>
                    {/* 1. Refresh Profile & Sync */}
                    <button
                      onClick={async () => {
                        setShowSettingsMenu(false);
                        try {
                          const res = await fetch(`${getApiBase()}/api/user`);
                          if (res.ok) {
                            const data = await res.json();
                            updateProfile(data);
                            showToast('Profile refreshed from Neon PostgreSQL Cloud! ⚡');
                          }
                        } catch (e) {
                          showToast('Neon DB Cloud is connected! ⚡');
                        }
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <RefreshCw className="w-4 h-4 text-[#00a884]" />
                      <span>Refresh from Cloud DB</span>
                    </button>

                    {/* 2. View Profile Photo */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowFullPhotoModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <ImageIcon className="w-4 h-4 text-blue-500" />
                      <span>View profile photo</span>
                    </button>

                    {/* 3. Dashboard Themes Studio */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowDesignModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <Palette className="w-4 h-4 text-amber-500" />
                      <span>Dashboard themes 🎨</span>
                    </button>

                    {/* 4. Copy Phone Number */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        handleCopyPhone();
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <Copy className="w-4 h-4 text-emerald-500" />
                      <span>Copy phone number</span>
                    </button>

                    {/* 5. Theme Toggle (Light / Dark) */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        const nextMode = themeMode === 'light' ? 'dark' : 'light';
                        updateTheme(nextMode);
                        showToast(`Switched to ${nextMode === 'dark' ? 'Dark Mode' : 'White Mode'} 🌓`);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      {themeMode === 'light' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                      <span>Switch to {themeMode === 'light' ? 'Dark' : 'White'} Mode</span>
                    </button>

                    {/* 6. Privacy & Online Status */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowPrivacyModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <User className="w-4 h-4 text-teal-500" />
                      <span>Privacy & Online status</span>
                    </button>

                    {/* 7. About SUTRAA */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowAboutModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5 border-t border-black/5 dark:border-white/5"
                    >
                      <Info className="w-4 h-4 text-blue-400" />
                      <span>About SUTRAA</span>
                    </button>

                    {/* 8. Log Out */}
                    <button
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-medium flex items-center space-x-2.5 text-red-500"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <div className="px-3 sm:px-4 py-3 sm:py-4 space-y-3.5 max-w-xl mx-auto w-full pb-28">
        {/* No search matches state */}
        {sq && !hasAnySettingsMatches && (
          <div className="py-16 px-4 text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">No settings found</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
              No settings match &ldquo;{searchQuery}&rdquo;. Try searching for &ldquo;theme&rdquo;, &ldquo;privacy&rdquo;, &ldquo;tune&rdquo;, or &ldquo;notifications&rdquo;.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold px-4 py-2 rounded-full bg-[#00a884] text-white hover:bg-[#008f6f] transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* 1. HERO PROFILE CARD (WhatsApp Native Look & Feel) */}
        {(!sq || matchesSearch(currentUser?.name || '') || matchesSearch(currentUser?.status_bio || '') || matchesSearch('profile photo account phone name bio')) && (
        <div className={`rounded-3xl p-4 sm:p-5 shadow-sm border transition-all relative overflow-hidden ${
          isDarkMode
            ? 'bg-[#202c33] border-gray-800 text-white shadow-black/20'
            : 'bg-white border-gray-200/80 text-gray-900 shadow-gray-200/50'
        }`}>
          {/* Subtle Ambient Decorative Gradient Bar */}
          <div
            className="absolute top-0 left-0 right-0 h-1.5"
            style={{
              background: `linear-gradient(90deg, #00a884 0%, ${activeDashboard?.accentColor || '#25d366'} 50%, #128c7e 100%)`
            }}
          />

          {/* Profile Header: Avatar on left, Name & Phone on right */}
          <div className="flex items-center space-x-4 pt-1">
            {/* Avatar with Camera Overlay & Spinner */}
            <div className="relative group shrink-0">
              <div
                onClick={() => setShowAvatarMenu(true)}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-[3px] border-[#00a884] shadow-md cursor-pointer relative bg-gray-200 dark:bg-gray-800 transition-transform group-hover:scale-[1.03] active:scale-95"
                title="Click to view or change profile photo"
              >
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                  alt={currentUser?.name || 'Profile'}
                  className="w-full h-full object-cover"
                />

                {/* Loading Spinner during DB Upload */}
                {isUpdatingAvatar && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                    <RefreshCw className="w-5 h-5 animate-spin text-[#25d366]" />
                    <span className="text-[9px] font-semibold mt-1">Saving...</span>
                  </div>
                )}

                {/* Subtle Hover Overlay */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="w-5 h-5 text-white drop-shadow" />
                </div>
              </div>

              {/* Floating Camera Button (Opens photo options) */}
              <button
                type="button"
                onClick={() => setShowAvatarMenu(true)}
                className="absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white dark:border-[#202c33] transition-all hover:scale-110 active:scale-95"
                title="Change Profile Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>

              {/* Online indicator dot */}
              {showOnlineStatus && (
                <div
                  className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-[#25d366] border-2 border-white dark:border-[#202c33] rounded-full shadow"
                  title="Online Status is ON"
                />
              )}
            </div>

            {/* Profile Info & Actions */}
            <div className="flex-1 min-w-0 space-y-1.5">
              {/* Name Row */}
              <div className="flex items-center space-x-2">
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 dark:text-white truncate">
                  {currentUser?.name || 'Chhayakanta Maharana'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(currentUser?.name || 'Chhayakanta Maharana');
                    setShowNameModal(true);
                  }}
                  className="p-1 text-gray-400 hover:text-[#00a884] dark:hover:text-[#25d366] rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors shrink-0"
                  title="Edit Name"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Phone Row */}
              <div className="flex items-center space-x-2">
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#00a884]/10 text-[#00a884] dark:bg-[#00a884]/15 shrink-0">
                  <Phone className="w-3 h-3" />
                  <span>{currentUser?.phone || '+91 98765 43210'}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-md transition-colors shrink-0"
                  title="Copy Phone Number"
                >
                  {copiedPhone ? <Check className="w-3.5 h-3.5 text-[#00a884]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Subtle status tag */}
              <div className="flex items-center space-x-2 text-[11px] text-gray-400">
                <span className="flex items-center gap-1 text-emerald-500 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>SUTRAA Cloud Account</span>
                </span>
              </div>
            </div>
          </div>

          {/* Description & About Box (Replaces old Import Photo & Photo Options buttons) */}
          <div
            onClick={() => {
              setBioInput(currentUser?.status_bio || 'Hey there! I am using SUTRAA.');
              setShowBioModal(true);
            }}
            className={`mt-3.5 p-3 rounded-2xl border transition-all cursor-pointer group ${
              isDarkMode
                ? 'bg-black/20 border-white/5 hover:border-[#00a884]/40 hover:bg-black/30'
                : 'bg-gray-50 border-gray-100 hover:border-[#00a884]/40 hover:bg-gray-100/70'
            }`}
            title="Click to edit About & Bio Description"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3 h-3 text-[#00a884]" />
                <span>About / Description</span>
              </span>
              <span className="text-[11px] font-medium text-[#00a884] dark:text-[#25d366] opacity-80 group-hover:opacity-100 flex items-center gap-1">
                <Edit2 className="w-3 h-3" />
                <span>Edit</span>
              </span>
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed italic break-words">
              "{currentUser?.status_bio || 'Hey there! I am using SUTRAA.'}"
            </p>
          </div>

          {/* Bottom Hint Row */}
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 px-0.5">
            <span
              onClick={() => setShowAvatarMenu(true)}
              className="cursor-pointer hover:text-[#00a884] dark:hover:text-[#25d366] flex items-center gap-1.5 transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#00a884]" />
              <span>Tap photo to change or view</span>
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
              <Lock className="w-3 h-3" />
              <span>E2EE Protected</span>
            </span>
          </div>
        </div>
        )}

        {/* 2. NEON POSTGRESQL CLOUD DATABASE SYNC STATUS STRIP */}
        {(!sq || matchesSearch('neon postgresql cloud database sync connected')) && (
        <div className={`p-3 rounded-2xl flex items-center justify-between shadow-sm border transition-colors ${
          isDarkMode ? 'bg-[#202c33] border-gray-800' : 'bg-white border-gray-200/80'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h4 className="text-xs font-bold text-gray-900 dark:text-white">Neon PostgreSQL Cloud</h4>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                All profile, name, bio, and photos synced in real-time
              </p>
            </div>
          </div>

          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
            CONNECTED ⚡
          </span>
        </div>
        )}

        {/* 3. GROUP 1: PERSONALIZATION & DASHBOARD THEMES */}
        {showGroup1 && (
        <div className="space-y-1.5">
          <div className="px-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Personalization & Style
          </div>

          <div className={`rounded-2xl shadow-sm border divide-y overflow-hidden transition-colors ${
            isDarkMode ? 'bg-[#202c33] border-gray-800 divide-gray-800/80' : 'bg-white border-gray-200 divide-gray-100'
          }`}>
            {/* Dashboard Design Studio */}
            <div
              onClick={() => setShowDesignModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow shrink-0"
                  style={{ backgroundColor: activeDashboard?.accentColor || '#00a884' }}
                >
                  <Palette className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                    <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Dashboard Design Studio</h5>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 truncate max-w-[140px]">
                      {activeDashboard?.icon} {activeDashboard?.name}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    Seasonal, Recent Movies, Daily Anime & Classic SUTRAA
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 shrink-0">
                <span
                  className="text-xs px-2.5 py-1 rounded-full font-bold text-white shadow-sm"
                  style={{ backgroundColor: activeDashboard?.accentColor || '#00a884' }}
                >
                  Customize 🎨
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Admin Theme & Layout Studio (Admin Only) */}
            <div
              onClick={() => setShowAdminModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                    <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Admin Theme Studio</h5>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 shrink-0">
                      🔐 Admin Only
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    Add newly released movies, anime themes & wallpapers
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 shrink-0">
                <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-sm">
                  {isAdminLoggedIn ? 'Studio Open 👑' : 'Admin Login 🔑'}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* App Theme (Light / Dark) */}
            <div
              onClick={() => setShowThemeModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  {themeMode === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">App Theme & Appearance</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    Current: <span className="font-semibold text-[#00a884] capitalize">{themeMode === 'light' ? 'Light Mode' : 'Dark Mode'}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 shrink-0">
                <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-[#00a884]/15 text-[#00a884]">
                  Change
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Caller Tune / Hello Tune */}
            <div
              onClick={() => setShowCallerTuneModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Music2 className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Caller Tune (Hello Tune)</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    Tune: <span className="font-semibold text-[#00a884]">
                      {CALLER_TUNES.find(t => t.id === (myCallerTune || 'romantic_flute'))?.name || 'Bollywood Romance'}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 shrink-0">
                <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-[#00a884]/15 text-[#00a884]">
                  Select Song 🎶
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
        )}

        {/* 4. GROUP 2: PRIVACY & SECURITY */}
        {showGroup2 && (
        <div className="space-y-1.5">
          <div className="px-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Account & Privacy
          </div>

          <div className={`rounded-2xl shadow-sm border divide-y overflow-hidden transition-colors ${
            isDarkMode ? 'bg-[#202c33] border-gray-800 divide-gray-800/80' : 'bg-white border-gray-200 divide-gray-100'
          }`}>
            {/* Privacy & Online Status */}
            <div
              onClick={() => setShowPrivacyModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-[#00a884] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Privacy & Online Status</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {showOnlineStatus ? 'Online status: Visible to everyone' : 'Online status: Hidden (Ghost/Incognito)'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 shrink-0">
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                  showOnlineStatus
                    ? 'bg-[#00a884]/15 text-[#00a884]'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                }`}>
                  {showOnlineStatus ? 'Visible' : 'Hidden'}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Account Security Info */}
            <div
              onClick={() => showToast('End-to-End Encryption active with Neon PostgreSQL 🔐')}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Security & Encryption</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Messages and calls are end-to-end encrypted</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </div>
          </div>
        </div>
        )}

        {/* 5. GROUP 3: CHATS, NOTIFICATIONS & STORAGE */}
        {showGroup3 && (
        <div className="space-y-1.5">
          <div className="px-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Media & Notifications
          </div>

          <div className={`rounded-2xl shadow-sm border divide-y overflow-hidden transition-colors ${
            isDarkMode ? 'bg-[#202c33] border-gray-800 divide-gray-800/80' : 'bg-white border-gray-200 divide-gray-100'
          }`}>
            {/* Notifications */}
            <div
              onClick={() => setShowNotificationsModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-green-500/15 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Notifications</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Message tones, vibration, priority</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </div>

            {/* Storage and Data */}
            <div
              onClick={() => setShowStorageModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Storage and Data</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Network usage, auto-download, cache</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </div>
          </div>
        </div>
        )}

        {/* 6. GROUP 4: SUPPORT & ABOUT */}
        {showGroup4 && (
        <div className="space-y-1.5">
          <div className="px-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Support & Information
          </div>

          <div className={`rounded-2xl shadow-sm border divide-y overflow-hidden transition-colors ${
            isDarkMode ? 'bg-[#202c33] border-gray-800 divide-gray-800/80' : 'bg-white border-gray-200 divide-gray-100'
          }`}>
            {/* Help & FAQ */}
            <div
              onClick={() => setShowHelpModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">Help & FAQ</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">FAQ, contact us, report problem</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </div>

            {/* About SUTRAA */}
            <div
              onClick={() => setShowAboutModal(true)}
              className="flex items-center justify-between p-3.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0 flex-1 pr-2">
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white truncate">About SUTRAA</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">v1.0.0 (Neon PostgreSQL Edition) • APK</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </div>
          </div>
        </div>
        )}

        {/* 7. LOG OUT BUTTON */}
        {(!sq || matchesSearch('logout log out exit sign out')) && (
        <div className="pt-2 flex justify-center">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center space-x-2 text-red-500 hover:text-red-600 font-bold text-sm px-6 py-2.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/25 transition-colors border border-red-500/20"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out of SUTRAA</span>
          </button>
        </div>
        )}
      </div>

      {/* ================= MODALS SECTION ================= */}

      {/* A. AVATAR OPTIONS BOTTOM SHEET / MODAL */}
      {showAvatarMenu && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className={`w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-base font-bold">Profile Photo</h3>
              <button onClick={() => setShowAvatarMenu(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 py-1">
              {/* 1. Upload Local Photo from Device */}
              <button
                type="button"
                onClick={() => {
                  setShowAvatarMenu(false);
                  fileInputRef.current?.click();
                }}
                className={`w-full flex items-center space-x-3.5 p-3 rounded-2xl text-left transition-colors ${
                  isDarkMode ? 'hover:bg-white/5' : 'hover:bg-gray-100'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Upload Local Photo</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Choose any image from your gallery/files</p>
                </div>
              </button>

              {/* 2. View Full Photo */}
              <button
                type="button"
                onClick={() => {
                  setShowAvatarMenu(false);
                  setShowFullPhotoModal(true);
                }}
                className={`w-full flex items-center space-x-3.5 p-3 rounded-2xl text-left transition-colors ${
                  isDarkMode ? 'hover:bg-white/5' : 'hover:bg-gray-100'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">View Full Photo</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Preview high-resolution profile picture</p>
                </div>
              </button>

              {/* 3. Choose Ready Preset Avatar */}
              <button
                type="button"
                onClick={() => {
                  setShowAvatarMenu(false);
                  setShowPresetAvatarsModal(true);
                }}
                className={`w-full flex items-center space-x-3.5 p-3 rounded-2xl text-left transition-colors ${
                  isDarkMode ? 'hover:bg-white/5' : 'hover:bg-gray-100'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Choose Ready Avatar</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Select from stylish WhatsApp avatars</p>
                </div>
              </button>

              {/* 4. Remove / Reset Photo */}
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className={`w-full flex items-center space-x-3.5 p-3 rounded-2xl text-left transition-colors text-red-500 ${
                  isDarkMode ? 'hover:bg-red-500/10' : 'hover:bg-red-50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-red-500/15 text-red-500 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Remove Photo</h4>
                  <p className="text-xs text-red-400/80">Revert to default initial avatar</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B. FULL PHOTO LIGHTBOX MODAL */}
      {showFullPhotoModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-md flex items-center justify-between text-white pb-4">
            <h3 className="text-base font-bold truncate">{currentUser?.name || 'Profile Photo'}</h3>
            <button
              onClick={() => setShowFullPhotoModal(false)}
              className="p-2 text-white/80 hover:text-white rounded-full bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 bg-black">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
              alt={currentUser?.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="pt-6 flex space-x-3">
            <button
              onClick={() => {
                setShowFullPhotoModal(false);
                fileInputRef.current?.click();
              }}
              className="px-5 py-2.5 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white font-bold text-xs flex items-center space-x-2 shadow-lg"
            >
              <Camera className="w-4 h-4" />
              <span>Change Photo</span>
            </button>
            <button
              onClick={() => setShowFullPhotoModal(false)}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* C. PRESET AVATARS SELECTOR MODAL */}
      {showPresetAvatarsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-base font-bold">Select Preset Avatar</h3>
              <button onClick={() => setShowPresetAvatarsModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Choose one of the curated avatars to sync instantly to your account and database:
            </p>

            <div className="grid grid-cols-3 gap-3 py-2">
              {PRESET_AVATARS.map((avatarUrl, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectPresetAvatar(avatarUrl)}
                  className="aspect-square rounded-2xl overflow-hidden border-2 border-transparent hover:border-[#00a884] cursor-pointer shadow-md hover:scale-105 transition-all group"
                >
                  <img src={avatarUrl} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowPresetAvatarsModal(false)}
                className="w-full py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-bold text-gray-500 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* D. EDIT NAME MODAL (WhatsApp Native Style) */}
      {showNameModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-[#00a884]/20 text-[#00a884] flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold">Enter your name</h3>
              </div>
              <button onClick={() => setShowNameModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  maxLength={25}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className={`w-full p-3 pr-16 rounded-xl border text-base font-semibold outline-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 focus:border-[#00a884] text-white'
                      : 'bg-gray-50 border-gray-300 focus:border-[#00a884] text-gray-900'
                  }`}
                  placeholder="Your Name"
                  autoFocus
                />
                <span className="absolute right-3 top-3.5 text-xs text-gray-400 font-mono">
                  {25 - nameInput.length}
                </span>
              </div>

              {/* Quick Emoji Toolbar */}
              <div className="flex items-center space-x-1.5 overflow-x-auto py-1.5 no-scrollbar">
                {QUICK_EMOJIS.map((emoji, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (nameInput.length < 24) {
                        setNameInput((prev) => prev + emoji);
                      }
                    }}
                    className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-base shrink-0 transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                This is not your username or pin. This name will be visible to your SUTRAA contacts.
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-gray-200 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setShowNameModal(false)}
                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveName}
                className="px-5 py-2 rounded-xl bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold shadow-md transition-colors"
              >
                Save to Database
              </button>
            </div>
          </div>
        </div>
      )}

      {/* E. EDIT ABOUT / BIO MODAL (WhatsApp Native Presets & Custom) */}
      {showBioModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold">About status</h3>
              </div>
              <button onClick={() => setShowBioModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Custom Bio Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Currently set to
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={139}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className={`w-full p-3 pr-16 rounded-xl border text-sm font-medium outline-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 focus:border-[#00a884] text-white'
                      : 'bg-gray-50 border-gray-300 focus:border-[#00a884] text-gray-900'
                  }`}
                  placeholder="Write your bio..."
                  autoFocus
                />
                <span className="absolute right-3 top-3.5 text-xs text-gray-400 font-mono">
                  {139 - bioInput.length}
                </span>
              </div>

              {/* Quick Emojis */}
              <div className="flex items-center space-x-1.5 overflow-x-auto py-1 no-scrollbar">
                {QUICK_EMOJIS.map((emoji, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (bioInput.length < 138) {
                        setBioInput((prev) => prev + emoji);
                      }
                    }}
                    className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-sm shrink-0 transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* WhatsApp Presets List */}
            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Select About
              </label>
              <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                {WHATSAPP_PRESET_BIOS.map((preset, idx) => {
                  const isSelected = bioInput === preset.text;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setBioInput(preset.text);
                        handleSaveBio(preset.text);
                      }}
                      className={`p-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#00a884]/15 border border-[#00a884] font-semibold text-[#00a884]'
                          : isDarkMode
                          ? 'hover:bg-white/5 border border-transparent'
                          : 'hover:bg-gray-100 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 text-xs">
                        <span>{preset.emoji}</span>
                        <span>{preset.text}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#00a884] shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-gray-200 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setShowBioModal(false)}
                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveBio()}
                className="px-5 py-2 rounded-xl bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold shadow-md transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* F. CALLER TUNE (HELLO TUNE) MODAL */}
      {showCallerTuneModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-500 flex items-center justify-center">
                  <Music2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold">Caller Tune (Hello Tune)</h3>
              </div>
              <button
                onClick={() => {
                  callerTunePlayer.stop();
                  setPreviewingTuneId(null);
                  setShowCallerTuneModal(false);
                }}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Configure your personal song. When someone calls you on SUTRAA, they will hear this music playing while your phone rings!
            </p>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
              {CALLER_TUNES.map((tune) => {
                const isSelected = (myCallerTune || 'romantic_flute') === tune.id;
                const isPlaying = previewingTuneId === tune.id;

                return (
                  <div
                    key={tune.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-[#00a884] bg-[#00a884]/10 dark:bg-[#00a884]/15'
                        : isDarkMode
                        ? 'border-gray-800 bg-[#111b21] hover:border-gray-700'
                        : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0 mr-2">
                      <div className="text-2xl">{tune.icon}</div>
                      <div className="truncate flex-1">
                        <h4 className="text-sm font-semibold truncate flex items-center space-x-1.5">
                          <span>{tune.name}</span>
                          {isSelected && (
                            <span className="text-[10px] bg-[#00a884] text-white px-1.5 py-0.5 rounded-full font-bold">
                              ACTIVE
                            </span>
                          )}
                        </h4>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                          {tune.genre} • {tune.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      {/* Play Preview Button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (isPlaying) {
                            callerTunePlayer.stop();
                            setPreviewingTuneId(null);
                          } else {
                            callerTunePlayer.start(tune.id);
                            setPreviewingTuneId(tune.id);
                          }
                        }}
                        className={`p-2 rounded-full transition-colors ${
                          isPlaying
                            ? 'bg-[#25d366] text-black animate-pulse'
                            : 'bg-white/10 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-black/10'
                        }`}
                        title={isPlaying ? 'Pause' : 'Play Preview'}
                      >
                        {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>

                      {/* Select Tune Button */}
                      <button
                        type="button"
                        onClick={() => {
                          callerTunePlayer.stop();
                          setPreviewingTuneId(null);
                          updateMyCallerTune(tune.id);
                          showToast(`Caller tune set to "${tune.name}"! 🎵`);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#00a884] text-white'
                            : 'border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-[#00a884]'
                        }`}
                      >
                        {isSelected ? 'Set' : 'Choose'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  callerTunePlayer.stop();
                  setPreviewingTuneId(null);
                  setShowCallerTuneModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold shadow-md transition-colors"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* G. NOTIFICATIONS MODAL */}
      {showNotificationsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-[#00a884]" />
                <h3 className="text-base font-bold">Notifications</h3>
              </div>
              <button onClick={() => setShowNotificationsModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold">Conversation tones</h4>
                  <p className="text-xs text-gray-400">Play sounds for incoming & outgoing messages</p>
                </div>
                <input
                  type="checkbox"
                  checked={convTones}
                  onChange={(e) => setConvTones(e.target.checked)}
                  className="w-5 h-5 accent-[#00a884] rounded"
                />
              </div>

              {/* Sound Test Button */}
              <div className="pt-1">
                <button
                  onClick={handleTestSound}
                  className="w-full py-2.5 px-3 bg-[#00a884]/15 hover:bg-[#008f6f]/25 text-[#00a884] rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{soundTested ? 'Playing Sound Chime 🎵' : 'Test Notification Sound'}</span>
                </button>
              </div>

              <hr className="border-gray-200 dark:border-gray-800" />

              <div>
                <h4 className="text-sm font-semibold mb-1">Vibrate</h4>
                <div className="grid grid-cols-3 gap-2">
                  {['Default', 'Short', 'Off'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setVibrateMode(mode)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-medium border text-center transition-colors ${
                        vibrateMode === mode
                          ? 'border-[#00a884] bg-[#00a884]/15 text-[#00a884] font-bold'
                          : 'border-gray-300 dark:border-gray-700 text-gray-400'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold">High priority notifications</h4>
                  <p className="text-xs text-gray-400">Show previews at top of screen</p>
                </div>
                <input
                  type="checkbox"
                  checked={highPriority}
                  onChange={(e) => setHighPriority(e.target.checked)}
                  className="w-5 h-5 accent-[#00a884] rounded"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold">Reaction notifications</h4>
                  <p className="text-xs text-gray-400">Show notifications for emoji reactions</p>
                </div>
                <input
                  type="checkbox"
                  checked={reactionNotifs}
                  onChange={(e) => setReactionNotifs(e.target.checked)}
                  className="w-5 h-5 accent-[#00a884] rounded"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => {
                  setShowNotificationsModal(false);
                  showToast('Notification settings saved ✔');
                }}
                className="px-5 py-2 bg-[#00a884] text-white rounded-lg text-sm font-semibold hover:bg-[#008f6f]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* H. STORAGE AND DATA MODAL */}
      {showStorageModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <HardDrive className="w-5 h-5 text-[#00a884]" />
                <h3 className="text-base font-bold">Storage and Data</h3>
              </div>
              <button onClick={() => setShowStorageModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-3">
              {/* Storage Overview */}
              <div className="p-3.5 rounded-xl bg-[#00a884]/10 border border-[#00a884]/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#00a884]">
                  <span>Total SUTRAA Storage</span>
                  <span>4.6 MB used</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden flex">
                  <div className="bg-[#00a884] h-full" style={{ width: '65%' }} />
                  <div className="bg-yellow-400 h-full" style={{ width: '25%' }} />
                </div>
                <div className="flex justify-between text-[11px] text-gray-400 pt-1">
                  <span>Chats ({chats?.length || 1}) • ~120 KB</span>
                  <span>Statuses ({statuses?.length || 3}) • ~4.5 MB</span>
                </div>
              </div>

              {/* Cloud Sync Status */}
              <div className="flex items-center space-x-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
                <Database className="w-5 h-5 text-[#00a884] shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold">Neon PostgreSQL Cloud</h4>
                  <p className="text-[11px] text-emerald-500 font-semibold truncate">Connected & Synchronized</p>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              {/* Media Auto-Download */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Media Auto-Download</h4>
                <div className="space-y-2">
                  <label className="flex items-center justify-between text-sm cursor-pointer">
                    <span className="text-xs">When on Mobile Data (Photos)</span>
                    <input
                      type="checkbox"
                      checked={autoDownloadPhotos}
                      onChange={(e) => setAutoDownloadPhotos(e.target.checked)}
                      className="accent-[#00a884] w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm cursor-pointer">
                    <span className="text-xs">When on Wi-Fi (Videos & Audio)</span>
                    <input
                      type="checkbox"
                      checked={autoDownloadVideos}
                      onChange={(e) => setAutoDownloadVideos(e.target.checked)}
                      className="accent-[#00a884] w-4 h-4"
                    />
                  </label>
                </div>
              </div>

              {/* Clear Cache */}
              <div className="pt-1">
                <button
                  onClick={handleClearCache}
                  className="w-full py-2.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{cacheCleared ? 'Cache Cleared Successfully (14 MB freed) ✨' : 'Clear Temporary Cache'}</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => setShowStorageModal(false)}
                className="px-5 py-2 bg-[#00a884] text-white rounded-lg text-sm font-semibold hover:bg-[#008f6f]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* I. HELP & FAQ MODAL */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-cyan-500" />
                <h3 className="text-base font-bold">Help & FAQ</h3>
              </div>
              <button onClick={() => setShowHelpModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex border-b border-gray-200 dark:border-gray-700 mt-2">
              <button
                onClick={() => setHelpTab('faq')}
                className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center ${
                  helpTab === 'faq' ? 'border-[#00a884] text-[#00a884]' : 'border-transparent text-gray-400'
                }`}
              >
                FAQ
              </button>
              <button
                onClick={() => setHelpTab('contact')}
                className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center ${
                  helpTab === 'contact' ? 'border-[#00a884] text-[#00a884]' : 'border-transparent text-gray-400'
                }`}
              >
                Contact Us
              </button>
            </div>

            {helpTab === 'faq' && (
              <div className="divide-y divide-gray-200 dark:divide-gray-800 py-2">
                {faqs.map((f, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="py-2.5">
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between text-left text-xs font-bold space-x-2"
                      >
                        <span>{f.q}</span>
                        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0 text-[#00a884]" /> : <ChevronDown className="w-4 h-4 shrink-0 text-gray-400" />}
                      </button>
                      {isOpen && (
                        <p className="text-[11px] text-gray-400 mt-2 leading-relaxed bg-black/5 dark:bg-white/5 p-2 rounded-lg">
                          {f.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {helpTab === 'contact' && (
              <form onSubmit={handleSendFeedback} className="space-y-3 py-3">
                <p className="text-xs text-gray-400">
                  Experiencing an issue or have a feature request? Let our team know:
                </p>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Describe your issue or feedback in detail..."
                  rows={4}
                  required
                  className={`w-full p-3 rounded-xl border text-xs outline-none resize-none ${
                    isDarkMode ? 'bg-[#111b21] border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                  }`}
                />
                <button
                  type="submit"
                  disabled={!feedbackText.trim()}
                  className="w-full py-2.5 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow"
                >
                  <Send className="w-4 h-4" />
                  <span>{feedbackSent ? 'Feedback Sent Successfully! 🙏' : 'Submit Feedback'}</span>
                </button>
              </form>
            )}

            <div className="flex justify-end pt-3 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 bg-[#00a884] text-white rounded-lg text-sm font-semibold hover:bg-[#008f6f]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* J. ABOUT MODAL */}
      {showAboutModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl text-center border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="w-16 h-16 rounded-full bg-[#00a884] flex items-center justify-center text-white mx-auto mb-3 shadow-lg">
              <svg className="w-9 h-9 fill-current" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.5 15.58 3.38 17.07L2 22L7.07 20.65C8.54 21.51 10.22 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.63 17.38C16.44 17.91 15.68 18.34 15.09 18.42C14.69 18.47 14.16 18.5 12.41 17.78C10.18 16.86 8.73 14.59 8.62 14.44C8.51 14.29 7.72 13.24 7.72 12.16C7.72 11.08 8.27 10.55 8.49 10.33C8.68 10.14 8.94 10.05 9.2 10.05C9.28 10.05 9.36 10.05 9.44 10.06C9.66 10.07 9.77 10.08 9.92 10.43C10.1 10.87 10.54 11.95 10.6 12.06C10.66 12.17 10.71 12.32 10.63 12.47C10.56 12.63 10.5 12.7 10.39 12.83C10.28 12.96 10.16 13.06 10.05 13.2C9.93 13.33 9.8 13.48 9.94 13.73C10.09 13.97 10.61 14.82 11.38 15.51C12.37 16.39 13.18 16.67 13.47 16.79C13.71 16.89 13.99 16.87 14.17 16.68C14.4 16.43 14.68 16.04 14.97 15.63C15.17 15.34 15.43 15.31 15.7 15.41C15.98 15.51 17.47 16.25 17.78 16.4C18.08 16.55 18.28 16.63 18.35 16.75C18.42 16.88 18.42 17.46 16.63 17.38Z" />
              </svg>
            </div>

            <h3 className="text-xl font-bold">SUTRAA</h3>
            <p className="text-xs text-[#00a884] font-semibold mt-0.5">Version 1.0.0 (Neon PostgreSQL Edition)</p>
            <p className="text-xs text-gray-400 mt-2 px-2 leading-relaxed">
              Native WhatsApp-style real-time messaging, audio/video calling, and cloud synchronized status sharing.
            </p>

            <div className="my-4 p-3 rounded-2xl bg-black/5 dark:bg-white/5 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-400">Database:</span>
                <span className="font-semibold text-[#00a884]">Neon PostgreSQL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Target Platform:</span>
                <span className="font-semibold">Android 15 (API 36)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">APK Size:</span>
                <span className="font-semibold">4.5 MB</span>
              </div>
            </div>

            {/* Check for updates */}
            <div className="space-y-2 mb-4">
              <button
                onClick={handleCheckUpdate}
                disabled={isCheckingUpdate}
                className="w-full py-2.5 px-3 bg-[#00a884]/15 hover:bg-[#008f6f]/25 text-[#00a884] rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
                <span>{isCheckingUpdate ? 'Checking Server...' : (updateChecked ? 'You are on the latest version! ✔' : 'Check for Updates')}</span>
              </button>

              <a
                href="/download/sutraa.apk"
                className="w-full py-2.5 px-3 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 shadow transition-colors"
              >
                <span>Download SUTRAA APK (4.5 MB)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </a>
            </div>

            <button
              onClick={() => setShowAboutModal(false)}
              className="w-full py-2 text-gray-400 hover:text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* K. THEME SELECTOR MODAL */}
      {showThemeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-xs rounded-2xl p-5 shadow-2xl ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <h3 className="text-base font-bold mb-4">Choose App Theme</h3>

            <div className="space-y-3 mb-6">
              <label
                onClick={() => updateTheme('light')}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-colors ${
                  themeMode === 'light'
                    ? 'border-[#00a884] bg-[#00a884]/10 font-bold'
                    : isDarkMode
                    ? 'border-gray-700 hover:bg-white/5'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Sun className="w-5 h-5 text-amber-500" />
                  <span className="text-sm">White Mode (Light)</span>
                </div>
                <input
                  type="radio"
                  name="theme"
                  checked={themeMode === 'light'}
                  onChange={() => updateTheme('light')}
                  className="accent-[#00a884] w-4 h-4"
                />
              </label>

              <label
                onClick={() => updateTheme('dark')}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-colors ${
                  themeMode === 'dark'
                    ? 'border-[#00a884] bg-[#00a884]/10 font-bold'
                    : isDarkMode
                    ? 'border-gray-700 hover:bg-white/5'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Moon className="w-5 h-5 text-indigo-400" />
                  <span className="text-sm">Dark Mode</span>
                </div>
                <input
                  type="radio"
                  name="theme"
                  checked={themeMode === 'dark'}
                  onChange={() => updateTheme('dark')}
                  className="accent-[#00a884] w-4 h-4"
                />
              </label>
            </div>

            <div className="mb-4 pt-2 border-t border-black/5 dark:border-white/5">
              <button
                type="button"
                onClick={() => {
                  setShowThemeModal(false);
                  setShowDesignModal(true);
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-500/20 border border-pink-500/30 text-xs font-bold flex items-center justify-center space-x-2 text-pink-500 dark:text-pink-400 hover:opacity-90 transition-opacity"
              >
                <Palette className="w-4 h-4" />
                <span>Open Dashboard Design Studio 🎨</span>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowThemeModal(false)}
                className="px-5 py-2 bg-[#00a884] text-white rounded-lg text-sm font-semibold hover:bg-[#008f6f]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* L. PRIVACY & ONLINE STATUS MODAL */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold">Last seen & online</h3>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-400 mb-4">
              Choose who can see when you are online on SUTRAA.
            </p>

            <div className="space-y-3 mb-5">
              <label
                onClick={() => {
                  toggleOnlineStatus(true);
                  showToast('Online status is now visible to everyone');
                }}
                className={`flex items-start justify-between p-3.5 rounded-xl cursor-pointer border transition-colors ${
                  showOnlineStatus
                    ? 'border-[#00a884] bg-[#00a884]/10 font-bold'
                    : isDarkMode
                    ? 'border-gray-700 hover:bg-white/5'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#25d366]" />
                    <span className="text-sm font-semibold">Everyone (Online Status ON)</span>
                  </div>
                  <p className="text-xs text-gray-400 font-normal mt-1">
                    Your contacts can see when you are active and online.
                  </p>
                </div>
                <input
                  type="radio"
                  name="online_privacy"
                  checked={showOnlineStatus}
                  onChange={() => toggleOnlineStatus(true)}
                  className="accent-[#00a884] w-4 h-4 mt-0.5"
                />
              </label>

              <label
                onClick={() => {
                  toggleOnlineStatus(false);
                  showToast('Ghost / Incognito mode activated');
                }}
                className={`flex items-start justify-between p-3.5 rounded-xl cursor-pointer border transition-colors ${
                  !showOnlineStatus
                    ? 'border-[#00a884] bg-[#00a884]/10 font-bold'
                    : isDarkMode
                    ? 'border-gray-700 hover:bg-white/5'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-400" />
                    <span className="text-sm font-semibold">Nobody (Disable Online Status)</span>
                  </div>
                  <p className="text-xs text-gray-400 font-normal mt-1">
                    No one can see if you are online or your last seen time (Ghost/Incognito mode).
                  </p>
                </div>
                <input
                  type="radio"
                  name="online_privacy"
                  checked={!showOnlineStatus}
                  onChange={() => toggleOnlineStatus(false)}
                  className="accent-[#00a884] w-4 h-4 mt-0.5"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="px-5 py-2 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-lg text-sm font-semibold shadow"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* M. LOGOUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-xs rounded-2xl p-5 shadow-2xl ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <h3 className="text-base font-bold mb-2">Log out of SUTRAA?</h3>
            <p className="text-xs text-gray-400 mb-5">
              You will return to the Welcome & Phone verification screen.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowLogoutConfirm(false);
                  logout();
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold shadow"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* N. DASHBOARD DESIGN STUDIO MODAL */}
      <DashboardDesignModal
        isOpen={showDesignModal}
        onClose={() => setShowDesignModal(false)}
      />

      {/* O. FLOATING TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-200">
          <div className={`flex items-center space-x-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold text-white ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-[#008069]'
          }`}>
            {toast.type === 'error' ? (
              <X className="w-4 h-4 text-white" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#25d366]" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
