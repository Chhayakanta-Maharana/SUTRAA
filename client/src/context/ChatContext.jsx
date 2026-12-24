import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { THEMES, getAllThemes, getActiveTheme, getActiveDashboardDetails } from '../utils/dashboardThemes';
import {
  getOrCreateUserKeyPair,
  deriveSharedKey,
  encryptTextMessage,
  decryptTextMessage,
  generateSecurityCode
} from '../utils/cryptoE2EE';

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

// Dynamic API base URL: connects to Neon server on local network when running inside Android APK
export const getApiBase = () => {
  const saved = localStorage.getItem('sutraa_server_url');
  if (saved) return saved;
  // If running in Capacitor Android environment
  if (window.location.protocol === 'capacitor:' || (window.location.hostname === 'localhost' && window.location.port !== '5000')) {
    return 'http://192.168.0.115:5000';
  }
  return '';
};

// Seed fallback data: Clean initial contacts matching the preview design
const FALLBACK_CHATS = [
  {
    id: 'c_priya_1',
    type: 'direct',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    is_muted: false,
    category: 'personal',
    unread_count: 0,
    is_online: false,
    last_seen: new Date().toISOString(),
    lastMsgTime: '8:53 AM',
    last_message: { text: 'Can we talk for a while. I need your help in the project', sender_id: 'me', status: 'read', created_at: new Date().toISOString() }
  },
  {
    id: 'c_chhaya',
    type: 'direct',
    name: 'chhaya',
    avatar: '',
    is_muted: false,
    category: 'personal',
    unread_count: 0,
    is_online: false,
    last_seen: new Date().toISOString(),
    lastMsgTime: '8:53 AM',
    last_message: { text: 'join in twitter', sender_id: 'me', status: 'read', created_at: new Date().toISOString() }
  },
  {
    id: 'c_priya_2',
    type: 'direct',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    is_muted: false,
    category: 'personal',
    unread_count: 0,
    is_online: true,
    last_seen: new Date().toISOString(),
    lastMsgTime: '8:53 AM',
    last_message: { text: "Totally agree with you! Let's connect soon.", sender_id: 'other', status: 'read', created_at: new Date().toISOString() }
  }
];

const FALLBACK_PRIYA_MESSAGES = [
  { id: 'm_p1', chat_id: 'c_priya', sender_id: 'u_priya', text: 'Hey! 👋\nAre you free this evening?', status: 'read', created_at: new Date(Date.now() - 45*60000).toISOString() },
  { id: 'm_p2', chat_id: 'c_priya', sender_id: 'me', text: 'Yes! 😄', status: 'read', created_at: new Date(Date.now() - 44*60000).toISOString() },
  { id: 'm_p3', chat_id: 'c_priya', sender_id: 'u_priya', text: "Great! Let's catch up over video call?", status: 'read', created_at: new Date(Date.now() - 43*60000).toISOString() },
  { id: 'm_p4', chat_id: 'c_priya', sender_id: 'me', text: 'Sure, sounds good! 🎉', status: 'read', created_at: new Date(Date.now() - 42*60000).toISOString() },
  { id: 'm_p5', chat_id: 'c_priya', sender_id: 'u_priya', text: '', media_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80', media_type: 'image', status: 'read', created_at: new Date(Date.now() - 38*60000).toISOString() },
  { id: 'm_p6', chat_id: 'c_priya', sender_id: 'u_priya', text: 'This view 😍', status: 'read', created_at: new Date(Date.now() - 38*60000).toISOString() },
  { id: 'm_p7', chat_id: 'c_priya', sender_id: 'me', text: 'Wow! 😍', status: 'read', created_at: new Date(Date.now() - 37*60000).toISOString() }
];

// Web Audio API sound generator for authentic WhatsApp messaging sounds
const playSound = (type = 'sent') => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'sent') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'received') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch (e) {}
};

export const ChatProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sutraa_user');
    return saved ? JSON.parse(saved) : {
      id: 'me',
      name: 'Chhayakanta Maharana',
      phone: '+91 98765 43210',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      status_bio: 'Hey there! 👋',
      is_online: true
    };
  });

  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem('sutraa_chats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Keep only c_priya test contact and any real contacts added by user
        const cleaned = parsed.filter(c => c.id === 'c_priya' || (!c.id.startsWith('c_code') && !c.id.startsWith('c_college') && !c.id.startsWith('c_study') && !c.id.startsWith('c_tech') && !c.id.startsWith('c_rahul') && !c.id.startsWith('c_sneha') && !c.id.startsWith('c_aman')));
        if (cleaned.length > 0) return cleaned;
      } catch (e) {}
    }
    return FALLBACK_CHATS;
  });

  // Online Status Privacy Setting (Incognito / Hide Online Status)
  const [showOnlineStatus, setShowOnlineStatus] = useState(() => {
    return localStorage.getItem('sutraa_show_online') !== 'false';
  });

  const toggleOnlineStatus = async (enabled) => {
    setShowOnlineStatus(enabled);
    localStorage.setItem('sutraa_show_online', enabled ? 'true' : 'false');
    try {
      await fetch(`${getApiBase()}/api/user`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_online: enabled })
      });
    } catch (e) {}
  };

  // End-to-End Encryption (E2EE) State & Key Management
  const [e2eeKeys, setE2eeKeys] = useState(null);

  useEffect(() => {
    getOrCreateUserKeyPair()
      .then((keys) => {
        setE2eeKeys(keys);
        fetch(`${getApiBase()}/api/user/keys`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_key: keys.publicKeyJwk })
        }).catch(() => {});
      })
      .catch((err) => console.warn('E2EE key generation notice:', err));
  }, []);

  // Contacts Permission State ('prompt' | 'granted' | 'denied')
  const [contactsPermission, setContactsPermission] = useState(() => {
    return localStorage.getItem('sutraa_contacts_permission') || 'prompt';
  });

  const requestContactsPermission = async (grant = true) => {
    const status = grant ? 'granted' : 'denied';
    setContactsPermission(status);
    localStorage.setItem('sutraa_contacts_permission', status);
    return status;
  };

  // Check if a single phone number is registered on SUTRAA
  const verifySutraaUser = async (phone) => {
    try {
      const res = await fetch(`${getApiBase()}/api/users/check?phone=${encodeURIComponent(phone)}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return { exists: false, message: 'Server unreachable' };
  };

  // Sync phone contacts with SUTRAA Neon DB
  const syncContactsWithSutraa = async (rawContacts = []) => {
    try {
      const res = await fetch(`${getApiBase()}/api/contacts/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contacts: rawContacts,
          currentPhone: currentUser?.phone
        })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return { success: false, onSutraa: [], notOnSutraa: [] };
  };

  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('chats');

  // Pure Theme Engine (No Mixed Mode)
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('sutraa_theme') || 'light';
  });
  const isDarkMode = themeMode === 'dark';

  // SUTRAA Dynamic Themes & Characters Specification
  const [activeThemeId, setActiveThemeIdState] = useState(() => {
    return localStorage.getItem('sutraa_active_theme') || 'demon_slayer';
  });

  const [wallpaperIntensity, setWallpaperIntensityState] = useState(() => {
    const saved = localStorage.getItem('sutraa_wallpaper_intensity');
    return saved ? parseFloat(saved) : 0.55;
  });

  const setWallpaperIntensity = (val) => {
    setWallpaperIntensityState(val);
    localStorage.setItem('sutraa_wallpaper_intensity', val.toString());
  };

  const [customWallpapers, setCustomWallpapers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sutraa_custom_wallpapers') || '{}');
    } catch (e) {
      return {};
    }
  });

  const setCustomWallpaperForTheme = (themeId, url) => {
    setCustomWallpapers((prev) => {
      const updated = {
        ...prev,
        [themeId]: {
          characterArt: url,
          characterWatermark: url
        }
      };
      localStorage.setItem('sutraa_custom_wallpapers', JSON.stringify(updated));
      return updated;
    });
  };

  const [characterActionState, setCharacterActionState] = useState('active'); // 'active' | 'idle'

  // Dashboard Design Engine (Seasonal, Movies, Anime, Normal)
  const [dashboardDesign, setDashboardDesign] = useState(() => {
    return localStorage.getItem('sutraa_dashboard_design') || 'anime';
  });
  const [dashboardSubTheme, setDashboardSubTheme] = useState(() => {
    return localStorage.getItem('sutraa_dashboard_subtheme') || 'demon_slayer';
  });

  // Admin Authentication & Custom Themes Management
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sutraa_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [adminToken, setAdminToken] = useState(() => {
    return localStorage.getItem('sutraa_admin_token') || null;
  });
  const isAdminLoggedIn = !!adminToken && !!adminUser;
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Custom themes loaded from server / localStorage
  const [customThemes, setCustomThemes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sutraa_custom_themes') || '{}');
    } catch (e) {
      return {};
    }
  });

  // Fetch custom themes from backend
  const fetchCustomThemes = async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/admin/themes`);
      const data = await res.json();
      if (data.success && data.themes) {
        setCustomThemes(data.themes);
        localStorage.setItem('sutraa_custom_themes', JSON.stringify(data.themes));
      }
    } catch (e) {
      // Keep cached custom themes if offline
    }
  };

  useEffect(() => {
    fetchCustomThemes();
  }, []);

  const loginAdmin = async (username, password) => {
    try {
      const res = await fetch(`${getApiBase()}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        setAdminUser(data.admin);
        setAdminToken(data.token);
        localStorage.setItem('sutraa_admin_user', JSON.stringify(data.admin));
        localStorage.setItem('sutraa_admin_token', data.token);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Invalid admin credentials' };
      }
    } catch (err) {
      // Local fallback for offline/Capacitor mode
      const validUser = (username || '').trim().toLowerCase();
      const validPass = (password || '').trim();
      if (
        (validUser === 'admin' || validUser === 'admin@sutraa.com' || validUser === 'chhayakanta') &&
        (validPass === 'admin123' || validPass === 'admin' || validPass === '123456')
      ) {
        const dummyAdmin = {
          username: validUser,
          name: 'SUTRAA System Administrator',
          role: 'Super Admin',
          permissions: ['all']
        };
        const dummyToken = 'sutraa_admin_token_' + Date.now();
        setAdminUser(dummyAdmin);
        setAdminToken(dummyToken);
        localStorage.setItem('sutraa_admin_user', JSON.stringify(dummyAdmin));
        localStorage.setItem('sutraa_admin_token', dummyToken);
        return { success: true };
      }
      return { success: false, error: 'Authentication failed. Please check credentials.' };
    }
  };

  const logoutAdmin = () => {
    setAdminUser(null);
    setAdminToken(null);
    localStorage.removeItem('sutraa_admin_user');
    localStorage.removeItem('sutraa_admin_token');
  };

  const saveCustomTheme = async (themeData) => {
    const updated = {
      ...customThemes,
      [themeData.id]: themeData
    };
    setCustomThemes(updated);
    localStorage.setItem('sutraa_custom_themes', JSON.stringify(updated));

    try {
      await fetch(`${getApiBase()}/api/admin/themes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(themeData)
      });
    } catch (e) {}

    // Automatically activate the newly added theme
    updateActiveTheme(themeData.id);
    return { success: true, theme: themeData };
  };

  const deleteCustomTheme = async (themeId) => {
    const updated = { ...customThemes };
    delete updated[themeId];
    setCustomThemes(updated);
    localStorage.setItem('sutraa_custom_themes', JSON.stringify(updated));

    if (activeThemeId === themeId) {
      updateActiveTheme('solo_leveling');
    }

    try {
      await fetch(`${getApiBase()}/api/admin/themes/${themeId}`, {
        method: 'DELETE'
      });
    } catch (e) {}
    return { success: true };
  };

  const updateActiveTheme = (themeId) => {
    setActiveThemeIdState(themeId);
    localStorage.setItem('sutraa_active_theme', themeId);
    const all = getAllThemes(customThemes);
    const theme = all[themeId];
    if (theme) {
      setDashboardDesign(theme.category);
      setDashboardSubTheme(theme.id);
      localStorage.setItem('sutraa_dashboard_design', theme.category);
      localStorage.setItem('sutraa_dashboard_subtheme', theme.id);
    }
  };

  const updateDashboardDesign = (designId, subTheme = 'auto') => {
    setDashboardDesign(designId);
    setDashboardSubTheme(subTheme);
    localStorage.setItem('sutraa_dashboard_design', designId);
    localStorage.setItem('sutraa_dashboard_subtheme', subTheme);
    const all = getAllThemes(customThemes);
    if (subTheme && subTheme !== 'auto' && all[subTheme]) {
      setActiveThemeIdState(subTheme);
      localStorage.setItem('sutraa_active_theme', subTheme);
    }
  };

  const currentTheme = getActiveTheme(activeThemeId, customWallpapers, customThemes);
  const activeDashboard = {
    ...currentTheme,
    designId: currentTheme.category,
    name: currentTheme.title,
    wallpaperUrl: currentTheme.characterWatermark || currentTheme.characterArt,
    isThemed: currentTheme.id !== 'classic'
  };

  // Chat Wallpaper Customization
  const [chatWallpaper, setChatWallpaper] = useState(() => {
    return localStorage.getItem('sutraa_wallpaper') || 'doodle';
  });

  const updateChatWallpaper = (wp) => {
    setChatWallpaper(wp);
    localStorage.setItem('sutraa_wallpaper', wp);
  };

  const updateTheme = (mode) => {
    setThemeMode(mode);
    localStorage.setItem('sutraa_theme', mode);
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('sutraa_auth') === 'true';
  });

  const loginUser = async (userData) => {
    const keys = e2eeKeys || await getOrCreateUserKeyPair();
    const user = {
      id: 'me',
      name: userData.name,
      phone: userData.phone,
      avatar: userData.avatar,
      status_bio: userData.status_bio || 'Hey there! I am using SUTRAA.',
      is_online: true,
      public_key: keys?.publicKeyJwk
    };
    setCurrentUser(user);
    localStorage.setItem('sutraa_user', JSON.stringify(user));
    localStorage.setItem('sutraa_remembered_user', JSON.stringify(user));
    localStorage.setItem('sutraa_auth', 'true');
    setIsAuthenticated(true);

    try {
      await fetch(`${getApiBase()}/api/auth/register-or-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: userData.phone,
          name: userData.name,
          avatar: userData.avatar,
          status_bio: userData.status_bio,
          public_key: keys?.publicKeyJwk
        })
      });
    } catch (e) {}

    updateProfile(user);
  };

  const logout = () => {
    localStorage.removeItem('sutraa_auth');
    // Keep sutraa_remembered_user so SUTRAA remembers the profile for 1-tap login!
    setIsAuthenticated(false);
    setActiveChat(null);
    setActiveTab('chats');
  };

  const [activeCall, setActiveCall] = useState(null);
  const [activeStory, setActiveStory] = useState(null);

  // Single dummy testing status: Priya Sharma
  const FALLBACK_STATUSES = [
    {
      id: 's_priya',
      user_id: 'u_priya',
      user_name: 'Priya Sharma',
      user_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      media_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      caption: 'Sunset vibes in the valley 🌅',
      created_at: new Date(Date.now() - 40 * 60000).toISOString()
    }
  ];

  const [statuses, setStatuses] = useState(() => {
    try {
      const saved = localStorage.getItem('sutraa_statuses');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Keep only Priya Sharma dummy test status and real user statuses (remove Aman and Sneha dummy)
        const cleaned = parsed.filter(s => s.id !== 's_aman' && s.id !== 's_sneha' && s.user_name !== 'Sneha Das' && (s.user_name !== 'Aman Kumar' || s.user_id === 'me'));
        if (cleaned.length > 0) return cleaned;
      }
    } catch (e) {}
    return FALLBACK_STATUSES;
  });

  useEffect(() => {
    localStorage.setItem('sutraa_statuses', JSON.stringify(statuses));
  }, [statuses]);

  // Viewed Statuses Tracker (Persists seen status IDs)
  const [viewedStatusIds, setViewedStatusIds] = useState(() => {
    try {
      const saved = localStorage.getItem('sutraa_viewed_statuses');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('sutraa_viewed_statuses', JSON.stringify(viewedStatusIds));
  }, [viewedStatusIds]);

  const markStatusAsViewed = (statusId) => {
    if (!statusId) return;
    setViewedStatusIds((prev) => {
      if (prev.includes(statusId)) return prev;
      return [...prev, statusId];
    });
  };

  const FALLBACK_CALLS = [
    {
      id: 'call_1',
      contact_name: 'Priya Sharma',
      contact_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      call_type: 'video',
      direction: 'incoming',
      timestamp_str: 'Today, 8:47 AM'
    },
    {
      id: 'call_2',
      contact_name: 'Priya Sharma',
      contact_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      call_type: 'audio',
      direction: 'outgoing',
      timestamp_str: 'Yesterday, 6:15 PM'
    }
  ];

  const [callsList, setCallsList] = useState(() => {
    const saved = localStorage.getItem('sutraa_calls');
    return saved ? JSON.parse(saved) : FALLBACK_CALLS;
  });

  useEffect(() => {
    localStorage.setItem('sutraa_calls', JSON.stringify(callsList));
  }, [callsList]);

  // Communities Management
  const FALLBACK_COMMUNITIES = [
    {
      id: 'comm_codebreakers',
      name: 'CodeBreakers Club',
      description: 'Official community for developers, engineers, and tech learners. Share code, collaborate on hackathons, and build future tech together.',
      avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
      member_count: 142,
      created_by: 'me',
      groups: [
        {
          id: 'c_codebreakers_announcements',
          name: 'Announcements',
          avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
          type: 'group',
          is_announcement: true,
          last_message: { text: 'Hackathon details shared...' }
        },
        {
          id: 'c_tech_enthusiasts',
          name: 'Tech Enthusiasts',
          avatar: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
          type: 'group',
          is_announcement: false,
          last_message: { text: 'New AI model is crazy!' }
        }
      ]
    }
  ];

  const [communities, setCommunities] = useState(() => {
    const saved = localStorage.getItem('sutraa_communities');
    return saved ? JSON.parse(saved) : FALLBACK_COMMUNITIES;
  });

  useEffect(() => {
    localStorage.setItem('sutraa_communities', JSON.stringify(communities));
  }, [communities]);

  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [serverUrl, setServerUrl] = useState(getApiBase());

  const socketRef = useRef(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('sutraa_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('sutraa_user', JSON.stringify(currentUser));
  }, [currentUser]);

  // Connect Socket.io
  useEffect(() => {
    const apiBase = getApiBase();
    const socket = io(apiBase || '/', { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to SUTRAA real-time socket server');
    });

    socket.on('new_message', async (message) => {
      let finalMessage = message;
      if (message.is_encrypted && message.ciphertext && message.iv && e2eeKeys) {
        try {
          const sharedKey = await deriveSharedKey(
            e2eeKeys.privateKeyJwk,
            activeChat?.public_key,
            message.chat_id
          );
          const decrypted = await decryptTextMessage(message.ciphertext, message.iv, sharedKey);
          finalMessage = { ...message, text: decrypted };
        } catch (e) {
          finalMessage = message;
        }
      }

      if (activeChat && message.chat_id === activeChat.id) {
        setMessages((prev) => {
          // If already exists with this exact message ID, prevent duplicate!
          if (prev.some((m) => m.id === finalMessage.id)) return prev;

          // If message is from 'me', check if we have a temporary optimistic message with same text sent within 10s
          if (finalMessage.sender_id === 'me') {
            const pendingIndex = prev.findIndex(
              (m) => (m.sender_id === 'me' && (m.text === finalMessage.text || m.id === finalMessage.id)) &&
              Math.abs(new Date(m.created_at || Date.now()).getTime() - new Date(finalMessage.created_at || Date.now()).getTime()) < 10000
            );
            if (pendingIndex !== -1) {
              const updated = [...prev];
              updated[pendingIndex] = finalMessage;
              return updated;
            }
          }

          return [...prev, finalMessage];
        });
        if (finalMessage.sender_id !== 'me') {
          playSound('received');
        }
      }
      fetchChats();
    });

    socket.on('user_typing', ({ chatId, isTyping: typingStatus }) => {
      if (activeChat && activeChat.id === chatId) {
        setPartnerTyping(typingStatus);
      }
    });

    socket.on('chat_updated', () => {
      fetchChats();
    });

    socket.on('community_created', (newComm) => {
      setCommunities((prev) => [newComm, ...prev.filter(c => c.id !== newComm.id)]);
      fetchChats();
    });

    socket.on('community_group_added', ({ communityId, group }) => {
      setCommunities(prev => prev.map(c => {
        if (c.id === communityId) {
          const exists = (c.groups || []).some(g => g.id === group.id);
          if (exists) return c;
          return { ...c, groups: [...(c.groups || []), group] };
        }
        return c;
      }));
      fetchChats();
    });

    socket.on('community_deleted', ({ id }) => {
      setCommunities(prev => prev.filter(c => c.id !== id));
    });

    socket.on('chat_deleted', ({ id }) => {
      setChats(prev => prev.filter(c => c.id !== id));
      setActiveChat(curr => (curr?.id === id ? null : curr));
    });

    socket.on('new_status', (newStatus) => {
      setStatuses(prev => [newStatus, ...prev.filter(s => s.id !== newStatus.id)]);
    });

    socket.on('user_updated', (updatedUser) => {
      if (updatedUser && updatedUser.id === 'me') {
        setCurrentUser(prev => ({ ...prev, ...updatedUser }));
        try {
          localStorage.setItem('sutraa_user', JSON.stringify(updatedUser));
          localStorage.setItem('sutraa_remembered_user', JSON.stringify(updatedUser));
        } catch (e) {}
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [activeChat]);

  // Fetch initial data from Neon PostgreSQL
  const fetchChats = async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/chats`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setChats(data);
        }
      }
    } catch (err) {
      console.log('Using offline cached chats');
    }
  };

  const fetchUser = async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/user`);
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data);
      }
    } catch (err) {}
  };

  const fetchStatuses = async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/statuses`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          // Keep only 1 dummy test contact (Priya) and real user statuses (filter out old dummy Aman and Sneha)
          const cleaned = data.filter(s => s.id !== 's_aman' && s.id !== 's_sneha');
          setStatuses(cleaned.length > 0 ? cleaned : FALLBACK_STATUSES);
          return;
        }
      }
    } catch (err) {}
    setStatuses(FALLBACK_STATUSES);
  };

  const fetchCalls = async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/calls`);
      if (res.ok) {
        const data = await res.json();
        setCallsList(data);
      }
    } catch (err) {
      setCallsList([
        {
          id: 'c1',
          contact_name: 'Priya Sharma',
          contact_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
          call_type: 'video',
          direction: 'incoming',
          timestamp_str: 'Today, 8:47 AM'
        },
        {
          id: 'c2',
          contact_name: 'Aman Kumar',
          contact_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          call_type: 'audio',
          direction: 'outgoing',
          timestamp_str: 'Yesterday, 6:15 PM'
        }
      ]);
    }
  };

  const fetchCommunities = async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/communities`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCommunities(data);
        }
      }
    } catch (err) {
      console.log('Using offline cached communities');
    }
  };

  useEffect(() => {
    fetchUser();
    fetchChats();
    fetchStatuses();
    fetchCalls();
    fetchCommunities();
  }, []);

  // When active chat changes, load messages
  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      try {
        const res = await fetch(`${getApiBase()}/api/chats/${activeChat.id}/messages`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : [];
          // Decrypt messages if encrypted
          const decryptedList = await Promise.all(
            list.map(async (msg) => {
              if (msg.is_encrypted && msg.ciphertext && msg.iv && e2eeKeys) {
                try {
                  const sharedKey = await deriveSharedKey(
                    e2eeKeys.privateKeyJwk,
                    activeChat.public_key,
                    activeChat.id
                  );
                  const dec = await decryptTextMessage(msg.ciphertext, msg.iv, sharedKey);
                  return { ...msg, text: dec };
                } catch (e) {
                  return msg;
                }
              }
              return msg;
            })
          );
          setMessages(decryptedList);
          return;
        }
      } catch (err) {}

      // Fallback local messages
      if (activeChat.id === 'c_priya') {
        setMessages(FALLBACK_PRIYA_MESSAGES);
      } else if (activeChat.id === 'c_codebreakers_announcements' || activeChat.id === 'c_codebreakers') {
        setMessages([
          {
            id: 'm_cb_1',
            chat_id: activeChat.id,
            sender_id: 'me',
            text: '📢 Welcome everyone to the CodeBreakers Club Community! All hackathon details, campus workshops, and developer resources will be announced here.',
            status: 'read',
            created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString()
          },
          {
            id: 'm_cb_2',
            chat_id: activeChat.id,
            sender_id: 'me',
            text: 'Hackathon details shared... Please register your teams before Friday 5:00 PM!',
            status: 'read',
            created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
          }
        ]);
      } else if (activeChat.id === 'c_tech_enthusiasts') {
        setMessages([
          {
            id: 'm_te_1',
            chat_id: activeChat.id,
            sender_id: 'u_aman',
            text: 'Hey all! Has anyone tried the new AI dev agents recently?',
            status: 'read',
            created_at: new Date(Date.now() - 40 * 60 * 1000).toISOString()
          },
          {
            id: 'm_te_2',
            chat_id: activeChat.id,
            sender_id: 'u_priya',
            text: 'New AI model is crazy! The context handling is super fast.',
            status: 'read',
            created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString()
          }
        ]);
      } else {
        const cached = localStorage.getItem(`sutraa_msgs_${activeChat.id}`);
        setMessages(cached ? JSON.parse(cached) : [
          {
            id: 'm_init_' + Date.now(),
            chat_id: activeChat.id,
            sender_id: 'me',
            text: `Welcome to ${activeChat.name}! Messages and announcements sent here are synchronized across devices.`,
            status: 'read',
            created_at: new Date().toISOString()
          }
        ]);
      }
    };

    loadMessages();

    if (socketRef.current) {
      socketRef.current.emit('join_chat', activeChat.id);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave_chat', activeChat.id);
      }
    };
  }, [activeChat]);

  // Send a message (End-to-End Encrypted with AES-256-GCM & ECDH)
  const sendMessage = async (text, mediaUrl = null, mediaType = 'none', extra = {}) => {
    if (!activeChat) return;
    if (!text && !mediaUrl && !extra.poll_data && !extra.location_data && !extra.contact_data) return;

    playSound('sent');

    const uniqueMsgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

    // Perform E2EE Encryption with AES-256-GCM
    let cipherData = { ciphertext: text || '', iv: '', is_encrypted: false };
    if (text && e2eeKeys) {
      try {
        const sharedKey = await deriveSharedKey(
          e2eeKeys.privateKeyJwk,
          activeChat?.public_key,
          activeChat.id
        );
        cipherData = await encryptTextMessage(text, sharedKey);
      } catch (e) {
        console.warn('E2EE encryption notice:', e);
      }
    }

    const tempMessage = {
      id: uniqueMsgId,
      chat_id: activeChat.id,
      sender_id: 'me',
      text: text || '',
      ciphertext: cipherData.ciphertext,
      iv: cipherData.iv,
      is_encrypted: cipherData.is_encrypted,
      media_url: mediaUrl,
      media_type: mediaType,
      status: 'sent',
      created_at: new Date().toISOString(),
      reactions: [],
      is_starred: false,
      reply_to: extra.reply_to || null,
      poll_data: extra.poll_data || null,
      location_data: extra.location_data || null,
      contact_data: extra.contact_data || null
    };

    setMessages((prev) => {
      // Prevent duplicates
      if (prev.some((m) => m.id === uniqueMsgId)) return prev;
      const next = [...prev, tempMessage];
      localStorage.setItem(`sutraa_msgs_${activeChat.id}`, JSON.stringify(next));
      return next;
    });

    // Update chat list preview
    const previewText = extra.poll_data
      ? `📊 Poll: ${extra.poll_data.question}`
      : extra.location_data
      ? `📍 Location: ${extra.location_data.title}`
      : extra.contact_data
      ? `👤 Contact: ${extra.contact_data.name}`
      : tempMessage;

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? { ...c, last_message: typeof previewText === 'string' ? { ...tempMessage, text: previewText } : tempMessage, lastMsgTime: 'Just now' }
          : c
      )
    );

    try {
      const res = await fetch(`${getApiBase()}/api/chats/${activeChat.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: uniqueMsgId,
          text: cipherData.is_encrypted ? cipherData.ciphertext : (extra.poll_data ? `📊 Poll: ${extra.poll_data.question}` : text),
          ciphertext: cipherData.ciphertext,
          iv: cipherData.iv,
          is_encrypted: cipherData.is_encrypted,
          sender_id: 'me',
          media_url: mediaUrl,
          media_type: mediaType
        })
      });

      if (res.ok) {
        const savedMessage = await res.json();
        setMessages((prev) => {
          // Replace temp and merge extra fields
          const filtered = prev.filter((m) => m.id !== uniqueMsgId && m.id !== savedMessage.id);
          return [...filtered, { ...savedMessage, text: text || savedMessage.text, is_encrypted: cipherData.is_encrypted, ...extra, reactions: tempMessage.reactions }];
        });
      }
    } catch (err) {
      // Offline fallback: simulated local reply
      if (activeChat.id === 'c_priya') {
        setTimeout(() => {
          const autoMsg = {
            id: 'reply_' + Date.now(),
            chat_id: activeChat.id,
            sender_id: 'u_priya',
            text: extra.poll_data ? "Voted on your poll! 👍" : "Thanks! Message received in SUTRAA! 😊",
            media_url: null,
            media_type: 'none',
            status: 'read',
            created_at: new Date().toISOString(),
            reactions: []
          };
          setMessages((prev) => {
            const next = [...prev, autoMsg];
            localStorage.setItem(`sutraa_msgs_${activeChat.id}`, JSON.stringify(next));
            return next;
          });
          playSound('received');
        }, 1500);
      }
    }
  };

  // WhatsApp Message Reactions
  const reactToMessage = (messageId, emoji) => {
    setMessages((prev) => {
      const next = prev.map((m) => {
        if (m.id !== messageId) return m;
        const currentReactions = m.reactions || [];
        const existingIdx = currentReactions.findIndex((r) => r.user_id === 'me' && r.emoji === emoji);
        let updatedReactions;
        if (existingIdx > -1) {
          updatedReactions = currentReactions.filter((_, i) => i !== existingIdx);
        } else {
          updatedReactions = [...currentReactions.filter((r) => r.user_id !== 'me'), { emoji, user_id: 'me', count: 1 }];
        }
        return { ...m, reactions: updatedReactions };
      });
      if (activeChat) {
        localStorage.setItem(`sutraa_msgs_${activeChat.id}`, JSON.stringify(next));
      }
      return next;
    });
  };

  // Delete message
  const deleteMessage = (messageId) => {
    setMessages((prev) => {
      const next = prev.filter((m) => m.id !== messageId);
      if (activeChat) {
        localStorage.setItem(`sutraa_msgs_${activeChat.id}`, JSON.stringify(next));
      }
      return next;
    });
  };

  // Star message
  const starMessage = (messageId) => {
    setMessages((prev) => {
      const next = prev.map((m) => {
        if (m.id !== messageId) return m;
        return { ...m, is_starred: !m.is_starred };
      });
      if (activeChat) {
        localStorage.setItem(`sutraa_msgs_${activeChat.id}`, JSON.stringify(next));
      }
      return next;
    });
  };

  // Vote on interactive Poll
  const votePoll = (messageId, optionIndex) => {
    setMessages((prev) => {
      const next = prev.map((m) => {
        if (m.id !== messageId || !m.poll_data) return m;
        const options = (m.poll_data.options || []).map((opt, idx) => {
          if (idx === optionIndex) {
            const voters = opt.voters || [];
            const hasVoted = voters.includes('me');
            const newVoters = hasVoted ? voters.filter((v) => v !== 'me') : [...voters, 'me'];
            return { ...opt, votes: newVoters.length, voters: newVoters };
          }
          return opt;
        });
        return { ...m, poll_data: { ...m.poll_data, options } };
      });
      if (activeChat) {
        localStorage.setItem(`sutraa_msgs_${activeChat.id}`, JSON.stringify(next));
      }
      return next;
    });
  };

  // Pin / Unpin Chat
  const pinChat = (chatId) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, is_pinned: !c.is_pinned } : c))
    );
  };

  // Archive / Unarchive Chat
  const archiveChat = (chatId) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, is_archived: !c.is_archived } : c))
    );
  };

  // Mute / Unmute Chat
  const muteChat = (chatId) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, is_muted: !c.is_muted } : c))
    );
  };

  // Import phone contacts from Android device address book (Capacitor Native + Web fallback)
  const importPhoneContacts = async () => {
    // 1. Try Native Android Capacitor Contacts plugin first
    try {
      const { Contacts } = await import('@capacitor-community/contacts');
      const perm = await Contacts.requestPermissions();
      if (perm?.contacts === 'granted' || perm?.contacts === 'limited') {
        setContactsPermission('granted');
        localStorage.setItem('sutraa_contacts_permission', 'granted');
        const result = await Contacts.getContacts({
          projection: { name: true, phones: true }
        });
        const deviceContacts = (result?.contacts || [])
          .map((c) => {
            const name = c.name?.display || [c.name?.given, c.name?.family].filter(Boolean).join(' ') || 'Phone Contact';
            const phone = c.phones?.[0]?.number || '';
            return { name: name.trim(), phone: phone.trim() };
          })
          .filter((c) => c.phone);

        if (deviceContacts.length > 0) {
          // Sync with SUTRAA backend to check who is already registered
          const syncRes = await syncContactsWithSutraa(deviceContacts);
          const registeredMap = new Map();
          (syncRes?.registered || []).forEach((u) => {
            const clean = (u.phone || '').replace(/\D/g, '').slice(-10);
            if (clean) registeredMap.set(clean, u);
          });

          // Import up to 50 contacts into local chat/contact directory
          const toImport = deviceContacts.slice(0, 50);
          for (const item of toImport) {
            const clean = item.phone.replace(/\D/g, '').slice(-10);
            const registeredUser = registeredMap.get(clean);
            const alreadyInChats = (chats || []).some(
              (ch) => ch.phone && ch.phone.replace(/\D/g, '').slice(-10) === clean
            );
            if (!alreadyInChats) {
              await createNewChat({
                name: registeredUser?.name || item.name,
                phone: item.phone,
                type: 'direct',
                category: 'personal',
                is_online: Boolean(registeredUser?.is_online),
                public_key: registeredUser?.public_key || null,
                avatar: registeredUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=00a884&color=fff&size=128`
              });
            }
          }
          return { success: true, count: toImport.length, registeredCount: registeredMap.size };
        }
      }
    } catch (e) {
      // Not running on native Android or plugin unavailable; fall back to Web Contacts API
    }

    // 2. Web Contacts Picker API fallback (Chrome on Android)
    if ('contacts' in navigator && 'ContactsManager' in window) {
      try {
        const props = ['name', 'tel'];
        const opts = { multiple: true };
        const selected = await navigator.contacts.select(props, opts);
        if (selected && selected.length > 0) {
          for (const item of selected) {
            const contactName = item.name?.[0] || 'Phone Contact';
            const contactPhone = item.tel?.[0] || '';
            await createNewChat({
              name: contactName,
              phone: contactPhone,
              type: 'direct',
              category: 'personal',
              avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(contactName)}&background=00a884&color=fff&size=128`
            });
          }
          return { success: true, count: selected.length };
        }
      } catch (e) {
        console.warn('Native contact picker cancelled:', e);
      }
    }
    return { success: false, reason: 'unsupported' };
  };

  // Caller Tune configuration (Hello Tune)
  const [myCallerTune, setMyCallerTune] = useState(() => {
    return localStorage.getItem('sutraa_caller_tune') || 'romantic_flute';
  });

  const updateMyCallerTune = (tuneId) => {
    setMyCallerTune(tuneId);
    localStorage.setItem('sutraa_caller_tune', tuneId);
  };

  // Start Voice or Video Call
  const startCall = (contactName, contactAvatar, type = 'audio', contactObj = null) => {
    // Look up contact in chats list to get actual online status and caller tune
    const contact = contactObj || chats.find(c =>
      c.name?.toLowerCase().includes(contactName?.toLowerCase()) ||
      (c.id === 'c_priya' && contactName?.toLowerCase().includes('priya'))
    );

    // Online status: only online contacts can answer the call!
    // Priya Sharma is the test dummy contact and is online
    const isContactOnline = contact ? Boolean(contact.is_online) : (contactName?.toLowerCase().includes('priya') ? true : false);

    // Caller Tune played to the caller while ringing:
    // If calling someone else, hear their configured tune; default for Priya is 'romantic_flute'
    const contactCallerTune = contact?.caller_tune || (contactName?.toLowerCase().includes('priya') ? 'romantic_flute' : 'lofi_chill');

    const newLog = {
      id: 'call_' + Date.now(),
      contact_name: contactName || 'Contact',
      contact_avatar: contactAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      call_type: type,
      direction: 'outgoing',
      timestamp_str: 'Just now'
    };
    setCallsList((prev) => [newLog, ...prev]);

    setActiveCall({
      contactName,
      contactAvatar,
      type,
      isOnline: isContactOnline,
      callerTune: contactCallerTune,
      status: 'calling',
      duration: 0,
      isMuted: false,
      isVideoOn: type === 'video'
    });

    fetch(`${getApiBase()}/api/calls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contact_name: contactName,
        contact_avatar: contactAvatar,
        call_type: type,
        direction: 'outgoing',
        timestamp_str: 'Just now'
      })
    }).then(() => fetchCalls()).catch(() => {});
  };

  const endCall = () => {
    setActiveCall(null);
  };

  // Post a new status (connected to Neon PostgreSQL cloud database)
  const postStatus = async (mediaUrl, caption) => {
    const statusId = 's_' + Date.now();
    const newStatus = {
      id: statusId,
      user_id: 'me',
      user_name: currentUser?.name || 'You',
      user_avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      media_url: mediaUrl,
      caption: caption || '',
      created_at: new Date().toISOString()
    };
    setStatuses((prev) => [newStatus, ...prev.filter(s => s.id !== statusId)]);

    try {
      const res = await fetch(`${getApiBase()}/api/statuses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          media_url: mediaUrl,
          caption: caption,
          user_id: 'me',
          user_name: currentUser?.name || 'You',
          user_avatar: currentUser?.avatar
        })
      });
      if (res.ok) {
        const saved = await res.json();
        setStatuses((prev) => [saved, ...prev.filter(s => s.id !== statusId && s.id !== saved.id)]);
        fetchStatuses();
      }
    } catch (err) {
      console.warn('Status saved locally (offline mode)');
    }
  };

  const deleteStatus = (statusId) => {
    setStatuses(prev => prev.filter(s => s.id !== statusId));
    setActiveStory(null);
  };

  const clearCallLogs = () => {
    setCallsList([]);
    localStorage.removeItem('sutraa_calls');
  };

  // Group Management & 4-Tier Hierarchy (Creator, Admin, Co-Admin, Member)
  const getGroupData = (groupId) => {
    if (!groupId) return null;
    const key = `sutraa_group_${groupId}`;
    try {
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch (e) {}

    const isAnnouncement = groupId.includes('ann') || groupId.includes('codebreakers');
    const defaultData = {
      groupId,
      permissions: {
        edit_group_info: 'all', // 'all' | 'admins'
        send_messages: isAnnouncement ? 'admins' : 'all', // 'all' | 'admins'
        add_members: 'all', // 'all' | 'admins'
        approve_members: false
      },
      participants: [
        {
          id: 'p_you',
          name: 'You',
          phone: '+91 98765 43210',
          avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          bio: 'Hey there! I am using SUTRAA.',
          role: 'creator', // 👑 Group/Community Creator
          isOnline: true
        },
        {
          id: 'p_priya',
          name: 'Priya Sharma',
          phone: '+91 98765 22222',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
          bio: 'Available for SUTRAA calls 🌸',
          role: 'admin', // 🛡️ Group Admin
          isOnline: true
        },
        {
          id: 'p_aman',
          name: 'Aman Kumar',
          phone: '+91 98765 33333',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          bio: 'Late night coding session ☕',
          role: 'co_admin', // 🎖️ Co-Admin (assigned by Admin/Creator to manage when Admin is away)
          isOnline: false
        },
        {
          id: 'p_rahul',
          name: 'Rahul Mehta',
          phone: '+91 98765 44444',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
          bio: 'Building future tech 🚀',
          role: 'member', // Member
          isOnline: false
        },
        {
          id: 'p_sneha',
          name: 'Sneha Das',
          phone: '+91 98765 55555',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
          bio: 'Morning mist in the mountains 🏔️',
          role: 'member', // Member
          isOnline: false
        }
      ]
    };
    try {
      localStorage.setItem(key, JSON.stringify(defaultData));
    } catch (e) {}
    return defaultData;
  };

  const updateGroupData = (groupId, partial) => {
    const current = getGroupData(groupId);
    const updated = { ...current, ...partial };
    try {
      localStorage.setItem(`sutraa_group_${groupId}`, JSON.stringify(updated));
    } catch (e) {}
    return updated;
  };

  const promoteToAdmin = (groupId, participantId) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const nextParticipants = group.participants.map(p =>
      p.id === participantId ? { ...p, role: 'admin' } : p
    );
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  const demoteFromAdmin = (groupId, participantId) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const target = group.participants.find(p => p.id === participantId);
    if (target?.role === 'creator') {
      throw new Error('Group Creator cannot be demoted!');
    }
    const nextParticipants = group.participants.map(p =>
      p.id === participantId ? { ...p, role: 'member' } : p
    );
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  // Co-Admin: Can be assigned by Creator OR Admin to manage the group when Admin is absent
  const promoteToCoAdmin = (groupId, participantId) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const target = group.participants.find(p => p.id === participantId);
    if (target?.role === 'creator') {
      throw new Error('Group Creator cannot be made Co-Admin!');
    }
    const nextParticipants = group.participants.map(p =>
      p.id === participantId ? { ...p, role: 'co_admin' } : p
    );
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  const demoteCoAdmin = (groupId, participantId) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const target = group.participants.find(p => p.id === participantId);
    if (target?.role === 'creator') {
      throw new Error('Group Creator cannot be demoted!');
    }
    const nextParticipants = group.participants.map(p =>
      p.id === participantId ? { ...p, role: 'member' } : p
    );
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  const transferCreator = (groupId, newCreatorId) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const nextParticipants = group.participants.map(p => {
      if (p.role === 'creator') return { ...p, role: 'admin' };
      if (p.id === newCreatorId) return { ...p, role: 'creator' };
      return p;
    });
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  const removeParticipantFromGroup = (groupId, participantId) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const target = group.participants.find(p => p.id === participantId);
    if (target?.role === 'creator') {
      throw new Error('Group Creator cannot be removed!');
    }
    const nextParticipants = group.participants.filter(p => p.id !== participantId);
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  const addParticipantToGroup = (groupId, newParticipant) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const participant = {
      id: newParticipant.id || 'p_' + Date.now(),
      name: newParticipant.name,
      phone: newParticipant.phone || '+91 98765 ' + Math.floor(10000 + Math.random() * 90000),
      avatar: newParticipant.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(newParticipant.name)}&background=00a884&color=fff&size=128`,
      bio: newParticipant.bio || 'Hey there! I am using SUTRAA.',
      role: newParticipant.role || 'member',
      isOnline: true
    };
    const nextParticipants = [...group.participants, participant];
    return updateGroupData(groupId, { participants: nextParticipants });
  };

  const updateGroupPermissions = (groupId, permissions) => {
    const group = getGroupData(groupId);
    if (!group) return null;
    const nextPermissions = { ...group.permissions, ...permissions };
    return updateGroupData(groupId, { permissions: nextPermissions });
  };

  const updateGroupDetails = (groupId, { name, avatar, description }) => {
    setChats(prev => prev.map(c =>
      c.id === groupId
        ? {
            ...c,
            ...(name ? { name } : {}),
            ...(avatar ? { avatar } : {}),
            ...(description ? { description } : {})
          }
        : c
    ));

    setActiveChat(curr =>
      curr?.id === groupId
        ? {
            ...curr,
            ...(name ? { name } : {}),
            ...(avatar ? { avatar } : {}),
            ...(description ? { description } : {})
          }
        : curr
    );

    const group = getGroupData(groupId);
    if (group) {
      updateGroupData(groupId, {
        ...(name ? { name } : {}),
        ...(avatar ? { avatar } : {}),
        ...(description ? { description } : {})
      });
    }
  };

  // Update profile with Neon PostgreSQL Cloud Sync
  const updateProfile = async (updatedData) => {
    let nextUser;
    setCurrentUser((prev) => {
      nextUser = { ...prev, ...updatedData };
      try {
        localStorage.setItem('sutraa_user', JSON.stringify(nextUser));
        localStorage.setItem('sutraa_remembered_user', JSON.stringify(nextUser));
      } catch (e) {
        console.warn('localStorage quota caution:', e);
      }
      return nextUser;
    });

    try {
      const res = await fetch(`${getApiBase()}/api/user`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (res.ok) {
        const saved = await res.json();
        setCurrentUser(saved);
        try {
          localStorage.setItem('sutraa_user', JSON.stringify(saved));
          localStorage.setItem('sutraa_remembered_user', JSON.stringify(saved));
        } catch (e) {}
        return { success: true, user: saved };
      }
    } catch (err) {
      console.error('Failed to sync profile with Neon DB:', err);
    }
    return { success: false, user: nextUser };
  };

  // Create new chat
  const createNewChat = async (chatData) => {
    const newChatObj = {
      id: 'c_' + Date.now(),
      type: chatData.type || 'direct',
      name: chatData.name,
      avatar: chatData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(chatData.name)}&background=00a884&color=fff&size=128`,
      category: chatData.category || (chatData.type === 'group' ? 'groups' : 'personal'),
      unread_count: 0,
      lastMsgTime: 'Just now',
      last_message: null
    };

    setChats((prev) => [newChatObj, ...prev]);
    setActiveChat(newChatObj);
    setShowNewChatModal(false);

    try {
      await fetch(`${getApiBase()}/api/chats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chatData)
      });
      fetchChats();
    } catch (err) {}
  };

  // Community Management Methods
  const createCommunity = async ({ name, description, avatar, initialGroupName }) => {
    const tempCommId = 'comm_' + Date.now();
    const tempAnnId = 'c_ann_' + Date.now();
    const tempSubId = initialGroupName ? 'c_sub_' + Date.now() : null;
    const defaultAvatar = avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80';

    const newComm = {
      id: tempCommId,
      name,
      description: description || '',
      avatar: defaultAvatar,
      member_count: 1,
      created_by: 'me',
      groups: [
        {
          id: tempAnnId,
          name: 'Announcements',
          avatar: defaultAvatar,
          type: 'group',
          is_announcement: true,
          last_message: { text: `📢 Welcome to ${name}!` }
        },
        ...(tempSubId ? [{
          id: tempSubId,
          name: initialGroupName,
          avatar: defaultAvatar,
          type: 'group',
          is_announcement: false,
          last_message: { text: `Welcome to ${initialGroupName}!` }
        }] : [])
      ]
    };

    setCommunities((prev) => [newComm, ...prev]);

    // Pre-populate chats
    const newChats = newComm.groups.map(g => ({
      id: g.id,
      name: g.is_announcement ? `${name} • Announcements` : g.name,
      avatar: g.avatar,
      type: 'group',
      category: 'groups',
      unread_count: 0,
      is_online: false,
      is_announcement: g.is_announcement,
      community_name: name,
      lastMsgTime: 'Just now',
      last_message: g.last_message
    }));
    setChats(prev => [...newChats, ...prev]);

    try {
      const res = await fetch(`${getApiBase()}/api/communities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          avatar: defaultAvatar,
          initial_group_name: initialGroupName
        })
      });
      if (res.ok) {
        const saved = await res.json();
        setCommunities((prev) => [saved, ...prev.filter(c => c.id !== tempCommId)]);
        fetchCommunities();
      }
    } catch (e) {
      console.warn('Community saved in offline storage');
    }
  };

  const addCommunityGroup = async (communityId, { name, avatar }) => {
    const tempId = 'c_sub_' + Date.now();
    const defaultAvatar = avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80';
    const newGroup = {
      id: tempId,
      name,
      avatar: defaultAvatar,
      type: 'group',
      is_announcement: false,
      last_message: { text: `Welcome to the new ${name} group!` }
    };

    setCommunities(prev => prev.map(c => {
      if (c.id === communityId) {
        return { ...c, groups: [...(c.groups || []), newGroup] };
      }
      return c;
    }));

    setChats(prev => [{
      id: newGroup.id,
      name: newGroup.name,
      avatar: newGroup.avatar,
      type: 'group',
      category: 'groups',
      unread_count: 0,
      lastMsgTime: 'Just now',
      last_message: newGroup.last_message
    }, ...prev]);

    try {
      const res = await fetch(`${getApiBase()}/api/communities/${communityId}/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, avatar: defaultAvatar })
      });
      if (res.ok) {
        fetchCommunities();
      }
    } catch (e) {}
  };

  const deleteCommunity = async (communityId) => {
    setCommunities(prev => prev.filter(c => c.id !== communityId));
    try {
      await fetch(`${getApiBase()}/api/communities/${communityId}`, {
        method: 'DELETE'
      });
    } catch (e) {}
  };

  const deleteChat = async (chatId) => {
    setChats(prev => prev.filter(c => c.id !== chatId));
    try {
      localStorage.removeItem(`sutraa_msgs_${chatId}`);
    } catch (e) {}
    setActiveChat(curr => (curr?.id === chatId ? null : curr));
    try {
      await fetch(`${getApiBase()}/api/chats/${chatId}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.warn('Chat deleted locally');
    }
  };

  const exitCommunity = async (communityId) => {
    const targetComm = communities.find(c => c.id === communityId);
    const groupIds = targetComm?.groups ? targetComm.groups.map(g => g.id) : [];

    // Remove community from state
    setCommunities(prev => prev.filter(c => c.id !== communityId));

    // Remove associated community chats from state
    setChats(prev => prev.filter(c => {
      if (groupIds.includes(c.id)) return false;
      if (targetComm && c.community_name === targetComm.name) return false;
      if (c.id === communityId) return false;
      return true;
    }));

    setActiveChat(curr => {
      if (!curr) return null;
      if (groupIds.includes(curr.id) || curr.id === communityId || (targetComm && curr.community_name === targetComm.name)) {
        return null;
      }
      return curr;
    });

    try {
      await fetch(`${getApiBase()}/api/communities/${communityId}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.warn('Community left locally');
    }
  };

  const openCommunityGroup = (community, group) => {
    let chat = chats.find(c => c.id === group.id);
    if (!chat) {
      chat = {
        id: group.id,
        name: group.is_announcement ? `${community.name} • Announcements` : group.name,
        avatar: group.avatar || community.avatar,
        type: 'group',
        category: 'groups',
        unread_count: 0,
        is_announcement: group.is_announcement,
        community_name: community.name,
        member_count: community.member_count || 142,
        last_message: group.last_message
      };
      setChats(prev => [chat, ...prev]);
    }
    setActiveChat(chat);
  };

  const updateServerUrl = (url) => {
    localStorage.setItem('sutraa_server_url', url);
    setServerUrl(url);
    fetchChats();
  };

  return (
    <ChatContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        loginUser,
        logout,
        themeMode,
        updateTheme,
        isDarkMode,
        chats,
        activeChat,
        setActiveChat,
        messages,
        filter,
        setFilter,
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,
        activeCall,
        setActiveCall,
        startCall,
        endCall,
        statuses,
        activeStory,
        setActiveStory,
        viewedStatusIds,
        markStatusAsViewed,
        callsList,
        showNewChatModal,
        setShowNewChatModal,
        partnerTyping,
        sendMessage,
        postStatus,
        deleteStatus,
        clearCallLogs,
        updateProfile,
        createNewChat,
        importPhoneContacts,
        showOnlineStatus,
        toggleOnlineStatus,
        serverUrl,
        updateServerUrl,
        fetchChats,
        communities,
        fetchCommunities,
        createCommunity,
        addCommunityGroup,
        deleteCommunity,
        deleteChat,
        exitCommunity,
        openCommunityGroup,
        myCallerTune,
        updateMyCallerTune,
        reactToMessage,
        deleteMessage,
        starMessage,
        votePoll,
        pinChat,
        archiveChat,
        muteChat,
        chatWallpaper,
        updateChatWallpaper,
        dashboardDesign,
        dashboardSubTheme,
        updateDashboardDesign,
        activeDashboard,
        THEMES,
        activeThemeId,
        setActiveThemeId: updateActiveTheme,
        updateActiveTheme,
        currentTheme,
        wallpaperIntensity,
        setWallpaperIntensity,
        customWallpapers,
        setCustomWallpaperForTheme,
        characterActionState,
        setCharacterActionState,
        adminUser,
        adminToken,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        showAdminModal,
        setShowAdminModal,
        customThemes,
        allThemes: getAllThemes(customThemes),
        saveCustomTheme,
        deleteCustomTheme,
        fetchCustomThemes,
        getGroupData,
        updateGroupData,
        promoteToAdmin,
        demoteFromAdmin,
        promoteToCoAdmin,
        demoteCoAdmin,
        transferCreator,
        removeParticipantFromGroup,
        addParticipantToGroup,
        updateGroupPermissions,
        updateGroupDetails,
        e2eeKeys,
        contactsPermission,
        requestContactsPermission,
        verifySutraaUser,
        syncContactsWithSutraa,
        generateSecurityCode
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
