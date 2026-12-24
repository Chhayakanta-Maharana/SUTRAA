import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import DashboardDesignModal from './DashboardDesignModal';
import {
  Plus,
  Camera,
  MoreVertical,
  Search,
  Upload,
  RotateCcw,
  Sparkles,
  Type,
  X,
  Send,
  Image as ImageIcon,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Radio,
  Share2,
  CheckCircle2,
  ArrowLeft,
  Shield,
  Palette,
  Settings,
  Users
} from 'lucide-react';

export default function UpdatesTab() {
  const {
    currentUser,
    statuses,
    setActiveStory,
    postStatus,
    isDarkMode,
    chats,
    viewedStatusIds,
    markStatusAsViewed,
    setActiveTab,
    activeDashboard
  } = useChat();

  const [showViewedUpdates, setShowViewedUpdates] = useState(true);

  // Search State
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 3-dots Menu & Modals State
  const [showMenu, setShowMenu] = useState(false);
  const [showStatusPrivacyModal, setShowStatusPrivacyModal] = useState(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [showDesignModal, setShowDesignModal] = useState(false);
  const [statusPrivacyOption, setStatusPrivacyOption] = useState(() => {
    return localStorage.getItem('sutraa_status_privacy') || 'contacts';
  });

  // Channel Creation Form State
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');

  // Toast Notification State
  const [toast, setToast] = useState(null);
  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Status Studio state: null | 'camera' | 'text' | 'preview'
  const [studioMode, setStudioMode] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [captionInput, setCaptionInput] = useState('');
  const [overlayText, setOverlayText] = useState('');
  const [overlayColor, setOverlayColor] = useState('#ffffff');
  const [overlayBg, setOverlayBg] = useState(true);
  const [textStatusColor, setTextStatusColor] = useState('from-[#00a884] to-[#005c4b]');
  const [facingMode, setFacingMode] = useState('user'); // 'user' or 'environment'
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // WhatsApp Channels
  const [channels, setChannels] = useState([
    {
      id: 'ch_sutraa',
      name: 'SUTRAA Official',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
      verified: true,
      followers: '5.2M',
      isFollowing: true,
      description: 'Official channel for SUTRAA news, updates, and releases.',
      posts: [
        {
          id: 'p1',
          text: '🚀 Welcome to SUTRAA v1.0! Experience rich voice notes, interactive polls, caller tunes, and real-time messaging.',
          time: 'Today, 10:45 AM',
          image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
          reactions: [{ emoji: '🔥', count: 1240 }, { emoji: '❤️', count: 890 }, { emoji: '👏', count: 430 }]
        }
      ]
    },
    {
      id: 'ch_tech',
      name: 'Tech & AI Trends',
      avatar: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=400&q=80',
      verified: true,
      followers: '2.1M',
      isFollowing: false,
      description: 'Daily artificial intelligence, robotics, and software engineering news.',
      posts: [
        {
          id: 'p2',
          text: '⚡ New generative AI models running locally on web browsers using WebGPU and WebAssembly.',
          time: 'Yesterday',
          image: null,
          reactions: [{ emoji: '🚀', count: 620 }, { emoji: '💡', count: 340 }]
        }
      ]
    },
    {
      id: 'ch_sports',
      name: 'Global Sports Live',
      avatar: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=400&q=80',
      verified: true,
      followers: '8.4M',
      isFollowing: false,
      description: 'Live scores, football breaking news, and transfer updates.',
      posts: [
        {
          id: 'p3',
          text: '🏆 Championship finals kickoff scheduled for Sunday 8 PM IST. Get ready!',
          time: '2 days ago',
          image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80',
          reactions: [{ emoji: '⚽', count: 3100 }, { emoji: '🔥', count: 1800 }]
        }
      ]
    },
    {
      id: 'ch_hackathon',
      name: 'Campus Hackathon Alerts',
      avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
      verified: false,
      followers: '450K',
      isFollowing: true,
      description: 'College tech fests, hackathons, and developer coding challenges.',
      posts: [
        {
          id: 'p4',
          text: '📢 48-Hour National Hackathon registration is live! Cash prizes up to ₹1,00,000.',
          time: '3 days ago',
          image: null,
          reactions: [{ emoji: '💻', count: 540 }, { emoji: '🎉', count: 410 }]
        }
      ]
    }
  ]);

  const [activeChannel, setActiveChannel] = useState(null);

  const toggleFollowChannel = (channelId) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === channelId ? { ...c, isFollowing: !c.isFollowing } : c))
    );
  };

  const reactToChannelPost = (channelId, postId, emoji) => {
    setChannels((prev) =>
      prev.map((ch) => {
        if (ch.id !== channelId) return ch;
        const updatedPosts = ch.posts.map((p) => {
          if (p.id !== postId) return p;
          const exists = (p.reactions || []).find((r) => r.emoji === emoji);
          let reactions;
          if (exists) {
            reactions = p.reactions.map((r) =>
              r.emoji === emoji ? { ...r, count: r.count + 1 } : r
            );
          } else {
            reactions = [...(p.reactions || []), { emoji, count: 1 }];
          }
          return { ...p, reactions };
        });
        return { ...ch, posts: updatedPosts };
      })
    );
  };

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  // My Status calculation
  const myStatuses = statuses.filter(
    (s) => s.user_id === 'me' || s.user_name === currentUser?.name
  );
  const myLatestStatus = myStatuses[0] || null;

  // Only show statuses from people who are in the user's contacts (chats list)
  const isFromContact = (s) => {
    // Single dummy testing contact: Priya Sharma (only if in contacts list)
    if (s.user_id === 'u_priya' || s.id === 's_priya' || s.user_name === 'Priya Sharma') {
      return chats.some((c) => c.id === 'c_priya' || c.name?.toLowerCase().includes('priya'));
    }

    // Real contact check: matches a direct contact in user's chats
    return chats.some((c) => {
      if (c.type === 'group') return false; // groups are not individual contacts
      if (c.id === s.user_id || c.id === `c_${s.user_id?.replace('u_', '')}`) return true;
      if (c.phone && s.phone && c.phone === s.phone) return true;
      if (c.name && s.user_name && c.name.toLowerCase().trim() === s.user_name.toLowerCase().trim()) return true;
      return false;
    });
  };

  // Other contacts' updates (filtered strictly by user contacts)
  const contactStatuses = statuses.filter(
    (s) => s.user_id !== 'me' && s.user_name !== currentUser?.name && isFromContact(s)
  );

  // Partition into Recent (unseen) and Viewed (seen) updates
  const recentUpdates = contactStatuses.filter((s) => !viewedStatusIds.includes(s.id));
  const viewedUpdates = contactStatuses.filter((s) => viewedStatusIds.includes(s.id));

  // Camera Management
  const startCamera = async (facing = facingMode) => {
    stopCamera();
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser environment.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err) {
      console.warn('Camera stream error:', err.message);
      setCameraError('Camera access unavailable. You can upload an image from your files instead.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    if (studioMode === 'camera') {
      startCamera(facingMode);
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [studioMode, facingMode]);

  const handleFlipCamera = () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopCamera();
    setCapturedImage(dataUrl);
    setStudioMode('preview');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result);
        stopCamera();
        setStudioMode('preview');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenStudio = (mode = 'camera') => {
    setCaptionInput('');
    setOverlayText('');
    setCapturedImage(null);
    setStudioMode(mode);
  };

  const handleCloseStudio = () => {
    stopCamera();
    setStudioMode(null);
    setCapturedImage(null);
    setCaptionInput('');
    setOverlayText('');
  };

  const handlePostStatus = async () => {
    if (studioMode === 'text') {
      if (!captionInput.trim()) return;
      await postStatus('', captionInput.trim());
    } else if (capturedImage) {
      // If overlay text is entered, merge it with caption or send together
      const fullCaption = overlayText.trim()
        ? (captionInput.trim() ? `${overlayText.trim()} • ${captionInput.trim()}` : overlayText.trim())
        : captionInput.trim();
      await postStatus(capturedImage, fullCaption);
    }
    handleCloseStudio();
  };

  const formatStatusTime = (dateStr) => {
    if (!dateStr) return 'Today, 8:40 AM';
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const diffMin = Math.floor((now - d) / 60000);
      if (diffMin < 1) return 'Just now';
      if (diffMin < 60) return `${diffMin}m ago`;
      const isToday = d.toDateString() === now.toDateString();
      if (isToday) {
        return `Today, ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
      }
      return `Yesterday, ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    } catch (e) {
      return 'Today, 8:40 AM';
    }
  };

  // Search filtering logic across Statuses and Channels
  const q = searchQuery.toLowerCase().trim();

  const filteredRecentUpdates = q
    ? recentUpdates.filter(
        (s) =>
          s.user_name?.toLowerCase().includes(q) ||
          s.caption?.toLowerCase().includes(q)
      )
    : recentUpdates;

  const filteredViewedUpdates = q
    ? viewedUpdates.filter(
        (s) =>
          s.user_name?.toLowerCase().includes(q) ||
          s.caption?.toLowerCase().includes(q)
      )
    : viewedUpdates;

  const filteredChannels = q
    ? channels.filter(
        (ch) =>
          ch.name.toLowerCase().includes(q) ||
          ch.description?.toLowerCase().includes(q) ||
          ch.posts?.some((p) => p.text?.toLowerCase().includes(q))
      )
    : channels;

  const isMyStatusMatching =
    !q ||
    'my status'.includes(q) ||
    (myLatestStatus?.caption && myLatestStatus.caption.toLowerCase().includes(q));

  const hasAnyMatches =
    !q ||
    isMyStatusMatching ||
    filteredRecentUpdates.length > 0 ||
    filteredViewedUpdates.length > 0 ||
    filteredChannels.length > 0;

  return (
    <div className={`flex flex-col h-full overflow-y-auto relative ${
      activeDashboard?.designId !== 'normal'
        ? 'bg-transparent text-inherit'
        : (isDarkMode ? 'bg-[#111b21] text-white' : 'bg-white text-gray-900')
    }`}>
      {/* Hidden File Input for Gallery upload */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Header with Search Toggle & Triple Dot Menu */}
      <div className={`px-4 py-3 flex items-center justify-between border-b sticky top-0 z-20 transition-colors shadow-sm ${
        activeDashboard?.designId !== 'normal'
          ? (isDarkMode ? 'bg-[#111b21]/80 backdrop-blur-md border-white/10 text-white' : 'bg-white/80 backdrop-blur-md border-black/5 text-gray-900')
          : (isDarkMode ? 'bg-[#202c33] border-gray-800 text-white' : 'bg-white border-gray-100 text-gray-900')
      }`}>
        {showSearch ? (
          <div className="flex items-center w-full space-x-2">
            <button
              onClick={() => {
                setShowSearch(false);
                setSearchQuery('');
              }}
              className="p-1 -ml-1 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-full transition-colors"
              title="Close search"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search updates, contacts, channels..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className={`w-full pl-9 pr-8 py-1.5 rounded-full text-xs outline-none border transition-colors ${
                  isDarkMode
                    ? 'bg-[#111b21] border-gray-700 text-white placeholder-gray-400 focus:border-[#00a884]'
                    : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-[#00a884]'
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
            <h2 className="text-xl font-bold tracking-tight">Updates</h2>
            <div className="flex items-center space-x-2 text-gray-500 relative">
              <button
                onClick={() => setShowSearch(true)}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 transition-colors"
                title="Search updates"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 transition-colors"
                title="More options"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {/* Triple Dot Dropdown Menu */}
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className={`absolute right-0 top-10 w-52 rounded-2xl shadow-2xl py-1.5 z-50 border transition-all animate-in fade-in zoom-in-95 duration-150 ${
                    isDarkMode
                      ? 'bg-[#233138] border-gray-700 text-gray-200'
                      : 'bg-white border-gray-100 text-gray-800'
                  }`}>
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setShowStatusPrivacyModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <Shield className="w-4 h-4 text-[#00a884]" />
                      <span>Status privacy</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setShowCreateChannelModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <Radio className="w-4 h-4 text-purple-500" />
                      <span>Create channel</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setShowDesignModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                    >
                      <Palette className="w-4 h-4 text-amber-500" />
                      <span>Dashboard themes 🎨</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setActiveTab('settings');
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5 border-t border-black/5 dark:border-white/5"
                    >
                      <Settings className="w-4 h-4 text-gray-400" />
                      <span>Settings</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <div className="p-4 space-y-6">
        {/* If searching with no matching results */}
        {q && !hasAnyMatches && (
          <div className="text-center py-12 px-4 space-y-3">
            <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto text-gray-400">
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold">No results found</h4>
            <p className="text-xs text-gray-400 max-w-xs mx-auto">
              No status updates or channels matched "{searchQuery}". Try searching another name or keyword.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-1.5 rounded-full bg-[#00a884] text-white text-xs font-semibold hover:bg-[#008f6f] shadow-sm transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Status section */}
        {(!q || isMyStatusMatching) && (
          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider text-[11px]">
              Status
            </h3>

            {/* My Status Row */}
            <div className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              <div
                onClick={() => {
                  if (myLatestStatus) {
                    setActiveStory(myLatestStatus);
                  } else {
                    handleOpenStudio('camera');
                  }
                }}
                className="flex items-center space-x-3.5 flex-1 cursor-pointer min-w-0"
              >
                <div className="relative shrink-0">
                  <div className={`w-13 h-13 rounded-full overflow-hidden p-0.5 ${
                    myLatestStatus ? 'ring-2 ring-[#00a884] ring-offset-2 ring-offset-transparent' : 'border border-gray-300'
                  }`}>
                    <img
                      src={myLatestStatus?.media_url || currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                      alt="My status"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  {!myLatestStatus && (
                    <div className="absolute bottom-0 right-0 w-5 h-5 bg-[#00a884] text-white rounded-full flex items-center justify-center border-2 border-white dark:border-[#111b21] shadow">
                      <Plus className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm">My Status</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {myLatestStatus ? formatStatusTime(myLatestStatus.created_at) : 'Tap to add status update'}
                  </p>
                </div>
              </div>

              {/* Camera / Plus Shortcuts */}
              <div className="flex items-center space-x-1 pl-2">
                <button
                  onClick={() => handleOpenStudio('camera')}
                  title="Camera Status"
                  className="p-2 rounded-full bg-[#00a884]/10 text-[#00a884] hover:bg-[#00a884]/20 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload Photo"
                  className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Recent updates list */}
        {filteredRecentUpdates.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider text-[11px]">
              Recent updates {q && `(${filteredRecentUpdates.length})`}
            </h3>

            <div className="space-y-2">
              {filteredRecentUpdates.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    markStatusAsViewed(item.id);
                    setActiveStory(item);
                  }}
                  className="flex items-center space-x-3.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-2 rounded-xl transition-colors"
                >
                  {/* Story circle with WhatsApp green ring */}
                  <div className="p-0.5 rounded-full ring-2 ring-[#00a884] ring-offset-2 ring-offset-transparent shrink-0">
                    <div className="w-12 h-12 rounded-full overflow-hidden">
                      <img
                        src={item.user_avatar || item.media_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                        alt={item.user_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate">{item.user_name || 'Contact'}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {item.caption || formatStatusTime(item.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Viewed updates list (Filtered by search) */}
        {filteredViewedUpdates.length > 0 && (
          <div>
            <div
              onClick={() => setShowViewedUpdates((prev) => !prev)}
              className="flex items-center justify-between cursor-pointer py-1 mb-2 select-none group"
            >
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-[11px] group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
                Viewed updates ({filteredViewedUpdates.length})
              </h3>
              <button className="text-gray-400 hover:text-gray-200 p-1">
                {showViewedUpdates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {showViewedUpdates && (
              <div className="space-y-2">
                {filteredViewedUpdates.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setActiveStory(item)}
                    className="flex items-center space-x-3.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-2 rounded-xl transition-colors opacity-80 hover:opacity-100"
                  >
                    {/* Story circle with muted gray ring (Seen status) */}
                    <div className="p-0.5 rounded-full ring-2 ring-gray-400 dark:ring-gray-600 ring-offset-2 ring-offset-transparent shrink-0">
                      <div className="w-12 h-12 rounded-full overflow-hidden">
                        <img
                          src={item.user_avatar || item.media_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                          alt={item.user_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate text-gray-700 dark:text-gray-300">
                        {item.user_name || 'Contact'}
                      </h4>
                      <p className="text-xs text-gray-400 truncate">
                        {item.caption || formatStatusTime(item.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Empty state when no updates from contacts */}
        {!q && recentUpdates.length === 0 && viewedUpdates.length === 0 && (
          <div className="text-center py-6 text-gray-400 text-xs space-y-1">
            <p className="font-medium text-gray-500">No status updates yet</p>
            <p className="text-[11px] text-gray-400">
              Only updates from your contacts will appear here.
            </p>
          </div>
        )}

        {/* Channels Section (Filtered by search) */}
        {filteredChannels.length > 0 && (
          <div className="pt-3 border-t border-black/5 dark:border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-inherit">Channels</h3>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Stay updated on topics you care about
                </p>
              </div>
              <button
                onClick={() => setShowCreateChannelModal(true)}
                className="text-xs font-semibold text-[#00a884] dark:text-[#25d366] hover:underline"
              >
                + New Channel
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredChannels.map((ch) => (
                <div
                  key={ch.id}
                  onClick={() => setActiveChannel(ch)}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center space-x-3 min-w-0 flex-1 pr-2">
                    <div className="relative shrink-0">
                      <img
                        src={ch.avatar}
                        alt={ch.name}
                        className="w-12 h-12 rounded-full object-cover border border-black/10 dark:border-white/10"
                      />
                      {ch.verified && (
                        <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#00a884] text-white rounded-full flex items-center justify-center text-[10px] border border-white dark:border-[#111b21]">
                          ✓
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1">
                        <h4 className="font-semibold text-sm truncate">{ch.name}</h4>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {ch.posts[0]?.text}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFollowChannel(ch.id);
                      triggerToast(ch.isFollowing ? `Unfollowed ${ch.name}` : `Following ${ch.name}`);
                    }}
                    className={`px-3.5 py-1 text-xs font-semibold rounded-full transition-all shrink-0 ${
                      ch.isFollowing
                        ? 'bg-black/10 dark:bg-white/10 text-gray-400 hover:bg-black/15'
                        : 'bg-[#00a884] hover:bg-[#008f6f] text-white shadow-sm'
                    }`}
                  >
                    {ch.isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Buttons */}
      <div className="absolute bottom-20 right-5 flex flex-col items-center space-y-3 z-30">
        {/* Text Status Button */}
        <button
          onClick={() => handleOpenStudio('text')}
          className="w-10 h-10 rounded-full bg-gray-200 dark:bg-[#202c33] text-gray-700 dark:text-gray-200 shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
        >
          <Type className="w-4 h-4" />
        </button>

        {/* Camera Status Button */}
        <button
          onClick={() => handleOpenStudio('camera')}
          className="w-14 h-14 rounded-full text-white shadow-2xl flex items-center justify-center active:scale-95 transition-all hover:scale-105"
          style={{
            background: activeDashboard?.designId !== 'normal'
              ? `linear-gradient(135deg, ${activeDashboard.accentColor}, ${activeDashboard.secondaryColor || activeDashboard.accentColor})`
              : '#00a884',
            boxShadow: activeDashboard?.designId !== 'normal'
              ? `0 10px 25px -4px ${activeDashboard.accentColor}80`
              : undefined
          }}
        >
          <Camera className="w-6 h-6" />
        </button>
      </div>

      {/* Active Channel Modal Viewer */}
      {activeChannel && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
          <div
            className={`w-full max-w-md max-h-[85vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden ${
              isDarkMode
                ? 'bg-[#111b21] text-white border border-white/10'
                : 'bg-white text-gray-900 border border-gray-200'
            }`}
          >
            {/* Channel Modal Header */}
            <div
              className={`p-4 border-b flex items-center justify-between ${
                isDarkMode ? 'bg-[#202c33] border-white/5' : 'bg-[#f0f2f5] border-gray-200'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <img
                  src={activeChannel.avatar}
                  alt={activeChannel.name}
                  className="w-10 h-10 rounded-full object-cover border"
                />
                <div className="min-w-0">
                  <div className="flex items-center space-x-1">
                    <h3 className="font-bold text-sm truncate">{activeChannel.name}</h3>
                    {activeChannel.verified && (
                      <span className="w-3.5 h-3.5 bg-[#00a884] text-white rounded-full flex items-center justify-center text-[8px]">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400">
                    {activeChannel.followers} followers
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    toggleFollowChannel(activeChannel.id);
                    triggerToast(activeChannel.isFollowing ? 'Unfollowed' : 'Following');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    activeChannel.isFollowing
                      ? 'bg-black/10 dark:bg-white/10 text-gray-400'
                      : 'bg-[#00a884] text-white shadow'
                  }`}
                >
                  {activeChannel.isFollowing ? 'Following' : 'Follow'}
                </button>
                <button
                  onClick={() => setActiveChannel(null)}
                  className="p-1 rounded-full text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Channel Posts Timeline */}
            <div
              className={`flex-1 overflow-y-auto p-4 space-y-4 ${
                isDarkMode ? 'wa-doodle-dark' : 'wa-doodle-light'
              }`}
            >
              {activeChannel.posts.map((post) => (
                <div
                  key={post.id}
                  className={`p-3.5 rounded-2xl shadow-sm border space-y-2.5 max-w-sm mx-auto ${
                    isDarkMode ? 'bg-[#202c33] border-white/5' : 'bg-white border-gray-100'
                  }`}
                >
                  {post.image && (
                    <img
                      src={post.image}
                      alt="Channel post"
                      className="w-full h-44 object-cover rounded-xl"
                    />
                  )}
                  <p className="text-sm leading-relaxed">{post.text}</p>
                  <span className="text-[10px] text-gray-400 block text-right">{post.time}</span>

                  {/* Channel emoji reactions */}
                  <div className="flex items-center space-x-2 pt-2 border-t border-black/5 dark:border-white/5">
                    {(post.reactions || []).map((r, idx) => (
                      <button
                        key={idx}
                        onClick={() => reactToChannelPost(activeChannel.id, post.id, r.emoji)}
                        className="px-2.5 py-1 rounded-full text-xs font-medium bg-black/5 dark:bg-white/5 hover:scale-105 active:scale-95 transition-transform flex items-center space-x-1 border border-black/5 dark:border-white/5"
                      >
                        <span>{r.emoji}</span>
                        <span className="text-[11px] opacity-80">{r.count}</span>
                      </button>
                    ))}
                    <button
                      onClick={() => reactToChannelPost(activeChannel.id, post.id, '❤️')}
                      className="p-1 text-gray-400 hover:text-red-500 rounded-full"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN STATUS STUDIO MODAL */}
      {studioMode && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between text-white select-none animate-fadeIn">
          {/* Top Controls Bar */}
          <div className="p-4 flex items-center justify-between z-30 bg-gradient-to-b from-black/80 to-transparent">
            <button
              onClick={handleCloseStudio}
              className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center space-x-3">
              {studioMode === 'preview' && (
                <button
                  onClick={() => setOverlayBg(!overlayBg)}
                  className="px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md text-xs font-semibold text-white flex items-center space-x-1"
                >
                  <Type className="w-3.5 h-3.5 text-[#00a884]" />
                  <span>Text Style</span>
                </button>
              )}

              {studioMode === 'camera' && (
                <button
                  onClick={handleFlipCamera}
                  className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* MAIN VIEWFINDER / CONTENT AREA */}
          <div className="flex-1 relative flex items-center justify-center overflow-hidden">
            {/* 1. Camera Viewfinder */}
            {studioMode === 'camera' && (
              <div className="w-full h-full relative flex items-center justify-center bg-neutral-900">
                {isCameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 max-w-xs">
                    <Camera className="w-12 h-12 text-gray-500 mx-auto mb-3 animate-pulse" />
                    <p className="text-sm font-semibold text-gray-300 mb-2">
                      {cameraError || 'Starting Camera...'}
                    </p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 px-4 py-2 bg-[#00a884] text-white rounded-full text-xs font-bold shadow inline-flex items-center space-x-1.5"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload from Device Files</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 2. Photo Preview & Text Overlay Editor */}
            {studioMode === 'preview' && capturedImage && (
              <div className="w-full h-full relative flex items-center justify-center">
                <img
                  src={capturedImage}
                  alt="Status Preview"
                  className="max-h-full max-w-full object-contain"
                />

                {/* Customizable Text Overlay Directly on top of photo */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 pointer-events-none">
                  {overlayText ? (
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-center text-xl font-bold shadow-2xl break-words pointer-events-auto ${
                      overlayBg ? 'bg-black/75 backdrop-blur-md' : ''
                    }`} style={{ color: overlayColor }}>
                      {overlayText}
                    </div>
                  ) : (
                    <div className="text-center text-white/60 text-xs bg-black/30 backdrop-blur px-3 py-1.5 rounded-full pointer-events-auto">
                      💡 Tap "Write on photo" below to add text over image
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. Text Status Mode */}
            {studioMode === 'text' && (
              <div className={`w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br ${textStatusColor} transition-all`}>
                <textarea
                  value={captionInput}
                  onChange={(e) => setCaptionInput(e.target.value)}
                  placeholder="Type a status..."
                  autoFocus
                  rows={4}
                  className="w-full max-w-md bg-transparent text-center text-2xl md:text-3xl font-bold text-white placeholder-white/50 outline-none resize-none"
                />

                {/* Color Selector Pills */}
                <div className="flex space-x-3 mt-8">
                  {[
                    'from-[#00a884] to-[#005c4b]',
                    'from-[#6b21a8] to-[#4c1d95]',
                    'from-[#1e40af] to-[#1e3a8a]',
                    'from-[#b91c1c] to-[#991b1b]',
                    'from-[#1f2937] to-[#111827]'
                  ].map((grad) => (
                    <button
                      key={grad}
                      onClick={() => setTextStatusColor(grad)}
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${grad} border-2 ${
                        textStatusColor === grad ? 'border-white scale-110' : 'border-transparent'
                      } shadow-md transition-all`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM CONTROLS & CAPTION BAR */}
          <div className="p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent z-30">
            {/* Camera Capture Controls */}
            {studioMode === 'camera' && (
              <div className="flex items-center justify-around py-3">
                {/* Upload from gallery */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md flex flex-col items-center"
                >
                  <ImageIcon className="w-6 h-6" />
                  <span className="text-[10px] mt-1 font-semibold">Gallery</span>
                </button>

                {/* Shutter Button */}
                <button
                  onClick={handleCapturePhoto}
                  className="w-18 h-18 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform shadow-2xl p-1"
                >
                  <div className="w-14 h-14 rounded-full bg-white hover:bg-gray-200" />
                </button>

                {/* Text Status shortcut */}
                <button
                  onClick={() => setStudioMode('text')}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md flex flex-col items-center"
                >
                  <Type className="w-6 h-6" />
                  <span className="text-[10px] mt-1 font-semibold">Text</span>
                </button>
              </div>
            )}

            {/* Photo Preview: Text Overlay & Bottom Caption */}
            {studioMode === 'preview' && (
              <div className="space-y-3 max-w-lg mx-auto w-full">
                {/* Input for writing text over the photo */}
                <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-black/60 border border-white/20">
                  <Type className="w-4 h-4 text-[#00a884] shrink-0" />
                  <input
                    type="text"
                    value={overlayText}
                    onChange={(e) => setOverlayText(e.target.value)}
                    placeholder="Write text directly on photo..."
                    className="w-full bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                  />
                  {overlayText && (
                    <button onClick={() => setOverlayText('')} className="text-gray-400">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Bottom WhatsApp Caption & Send Button */}
                <div className="flex items-center space-x-3">
                  <div className="flex-1 flex items-center px-4 py-2.5 rounded-full bg-black/60 border border-white/20">
                    <input
                      type="text"
                      value={captionInput}
                      onChange={(e) => setCaptionInput(e.target.value)}
                      placeholder="Add a caption..."
                      className="w-full bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                    />
                  </div>

                  <button
                    onClick={handlePostStatus}
                    className="w-12 h-12 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white flex items-center justify-center shadow-lg active:scale-95 transition-all"
                  >
                    <Send className="w-5 h-5 ml-0.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Text Status Post Button */}
            {studioMode === 'text' && (
              <div className="flex justify-end max-w-md mx-auto w-full pt-2">
                <button
                  onClick={handlePostStatus}
                  disabled={!captionInput.trim()}
                  className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl transition-all ${
                    captionInput.trim()
                      ? 'bg-[#00a884] hover:bg-[#008f6f] text-white active:scale-95'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5 ml-0.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1. STATUS PRIVACY MODAL */}
      {showStatusPrivacyModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-[#00a884]" />
                <h3 className="text-base font-bold">Status privacy</h3>
              </div>
              <button onClick={() => setShowStatusPrivacyModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Who can see my status updates:
            </p>

            <div className="space-y-2 py-1">
              {[
                { id: 'contacts', title: 'My contacts', desc: 'All saved contacts can view your statuses' },
                { id: 'except', title: 'My contacts except...', desc: 'Hide updates from specific people' },
                { id: 'only', title: 'Only share with...', desc: 'Share updates with selected contacts only' },
                { id: 'ghost', title: 'Ghost / Incognito Mode', desc: 'View statuses anonymously and hide your presence' }
              ].map((opt) => (
                <label
                  key={opt.id}
                  onClick={() => {
                    setStatusPrivacyOption(opt.id);
                    localStorage.setItem('sutraa_status_privacy', opt.id);
                  }}
                  className={`flex items-start justify-between p-3 rounded-2xl cursor-pointer border transition-colors ${
                    statusPrivacyOption === opt.id
                      ? 'border-[#00a884] bg-[#00a884]/10 font-bold'
                      : isDarkMode
                      ? 'border-gray-700 hover:bg-white/5'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div>
                    <h4 className="text-sm font-semibold">{opt.title}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                  </div>
                  <input
                    type="radio"
                    name="status_privacy"
                    checked={statusPrivacyOption === opt.id}
                    onChange={() => {
                      setStatusPrivacyOption(opt.id);
                      localStorage.setItem('sutraa_status_privacy', opt.id);
                    }}
                    className="accent-[#00a884] w-4 h-4 mt-0.5"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => {
                  setShowStatusPrivacyModal(false);
                  triggerToast('Status privacy updated ✔');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold shadow-md transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. CREATE CHANNEL MODAL */}
      {showCreateChannelModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Radio className="w-5 h-5 text-purple-500" />
                <h3 className="text-base font-bold">Create a Channel</h3>
              </div>
              <button onClick={() => setShowCreateChannelModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Reach unlimited followers and share news, updates, or blogs. Your phone number remains completely private.
            </p>

            <div className="space-y-3 py-1">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Channel Name</label>
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="e.g. Daily Tech Highlights"
                  className={`w-full p-3 rounded-xl border text-sm outline-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 focus:border-[#00a884] text-white'
                      : 'bg-gray-50 border-gray-300 focus:border-[#00a884] text-gray-900'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Description</label>
                <textarea
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                  placeholder="Describe your channel for your followers..."
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-xs outline-none resize-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 focus:border-[#00a884] text-white'
                      : 'bg-gray-50 border-gray-300 focus:border-[#00a884] text-gray-900'
                  }`}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end space-x-2 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => setShowCreateChannelModal(false)}
                className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newChannelName.trim()) {
                    triggerToast('Please enter a channel name', 'error');
                    return;
                  }
                  const newChan = {
                    id: 'ch_' + Date.now(),
                    name: newChannelName.trim(),
                    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
                    verified: true,
                    followers: '1',
                    isFollowing: true,
                    description: newChannelDesc.trim() || 'Official SUTRAA public channel.',
                    posts: [
                      {
                        id: 'p_' + Date.now(),
                        text: `Welcome to ${newChannelName.trim()}! Thanks for following. 🎉`,
                        time: 'Just now',
                        image: null,
                        reactions: [{ emoji: '🎉', count: 1 }, { emoji: '❤️', count: 1 }]
                      }
                    ]
                  };
                  setChannels((prev) => [newChan, ...prev]);
                  setNewChannelName('');
                  setNewChannelDesc('');
                  setShowCreateChannelModal(false);
                  triggerToast(`Channel "${newChan.name}" created! 📢`);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold shadow-md transition-colors"
              >
                Create Channel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. DASHBOARD DESIGN STUDIO MODAL */}
      <DashboardDesignModal
        isOpen={showDesignModal}
        onClose={() => setShowDesignModal(false)}
      />

      {/* 4. FLOATING TOAST NOTIFICATION */}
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
