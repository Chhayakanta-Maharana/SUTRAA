import React, { useState, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import {
  Shield,
  Lock,
  Unlock,
  Key,
  Plus,
  Palette,
  Sparkles,
  Film,
  Trash2,
  Edit2,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  Eye,
  Sliders,
  Zap,
  ArrowRight,
  LogOut,
  RefreshCw,
  Search,
  MessageSquare,
  MessageSquarePlus,
  Radio,
  Users,
  Phone,
  Settings
} from 'lucide-react';

const PRESET_PALETTES = [
  { name: 'Neon Cyan', accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)', icon: '⚡' },
  { name: 'Flame Orange', accent: '#f97316', glow: 'rgba(249, 115, 22, 0.45)', icon: '🔥' },
  { name: 'Crimson Red', accent: '#ef4444', glow: 'rgba(239, 68, 68, 0.45)', icon: '🩸' },
  { name: 'Monarch Purple', accent: '#a855f7', glow: 'rgba(168, 85, 247, 0.45)', icon: '👑' },
  { name: 'Cyber Yellow', accent: '#eab308', glow: 'rgba(234, 179, 8, 0.45)', icon: '⚡' },
  { name: 'Emerald Haori', accent: '#10b981', glow: 'rgba(16, 185, 129, 0.45)', icon: '🍃' },
  { name: 'Sakura Rose', accent: '#f43f5e', glow: 'rgba(244, 63, 94, 0.45)', icon: '🌸' },
  { name: 'Electric Blue', accent: '#3b82f6', glow: 'rgba(59, 130, 246, 0.45)', icon: '🌀' }
];

const PRESET_ICONS = ['🍿', '🎬', '⚔️', '🔥', '🌀', '⚡', '👑', '🌸', '🩸', '❄️', '🦇', '🪚', '🤖', '🗡️', '🍃', '🪐'];

export default function AdminThemeStudioModal() {
  const {
    showAdminModal,
    setShowAdminModal,
    adminUser,
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin,
    allThemes,
    customThemes,
    saveCustomTheme,
    deleteCustomTheme,
    activeThemeId,
    updateActiveTheme
  } = useChat();

  // Login form state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Admin Dashboard Tabs: 'manage' | 'editor' | 'about'
  const [activeAdminTab, setActiveAdminTab] = useState('manage');

  // Filter for themes list
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [themeSearch, setThemeSearch] = useState('');

  // Editor form state for creating or editing theme
  const [editingThemeId, setEditingThemeId] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    category: 'movies',
    title: '',
    badgeText: 'New Release',
    characterName: '',
    quote: '',
    actionButtonText: 'Sprint',
    elementIcon: '🍿',
    accentColor: '#38bdf8',
    secondaryColor: '#3b82f6',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    bgBase: 'bg-[#080d1a]',
    bgCard: 'bg-[#0d1627]/90 border-cyan-900/40',
    headerBg: 'bg-[#0a1120]/95 border-b border-cyan-950/60',
    chipActive: 'bg-gradient-to-r from-cyan-600 to-blue-700 text-white shadow-cyan-900/40',
    fabBg: 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.5)]',
    badgeBg: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
    characterArt: '',
    characterThumbnail: '',
    characterWatermark: ''
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);

  // Handle Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    const res = await loginAdmin(username, password);
    setIsLoggingIn(false);
    if (!res.success) {
      setLoginError(res.error || 'Invalid administrator credentials');
    }
  };

  // Switch to Editor to create new theme
  const handleStartNewTheme = () => {
    setEditingThemeId(null);
    setFormData({
      id: 'movie_' + Date.now().toString(36),
      category: 'movies',
      title: '',
      badgeText: 'New Release',
      characterName: '',
      quote: '',
      actionButtonText: 'Sprint',
      elementIcon: '🍿',
      accentColor: '#38bdf8',
      secondaryColor: '#3b82f6',
      glowColor: 'rgba(56, 189, 248, 0.45)',
      bgBase: 'bg-[#080d1a]',
      bgCard: 'bg-[#0d1627]/90 border-cyan-900/40',
      headerBg: 'bg-[#0a1120]/95 border-b border-cyan-950/60',
      chipActive: 'bg-gradient-to-r from-cyan-600 to-blue-700 text-white shadow-cyan-900/40',
      fabBg: 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.5)]',
      badgeBg: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
      characterArt: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80',
      characterThumbnail: '',
      characterWatermark: ''
    });
    setActiveAdminTab('editor');
  };

  // Switch to Editor to edit existing theme
  const handleEditTheme = (theme) => {
    setEditingThemeId(theme.id);
    setFormData({
      ...theme,
      actionButtonText: theme.actionButtonText || 'Sprint'
    });
    setActiveAdminTab('editor');
  };

  // Handle local image file upload for Wallpaper or Thumbnail
  const handleLocalImageUpload = (e, field = 'characterArt') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target.result;

      // Update state immediately with base64 for instant preview
      setFormData((prev) => ({
        ...prev,
        [field]: base64Data,
        ...(field === 'characterArt' && !prev.characterThumbnail ? { characterThumbnail: base64Data } : {})
      }));

      // Also persist to server uploads folder
      try {
        const res = await fetch('/api/admin/upload-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64Data,
            filename: file.name,
            folder: field === 'characterArt' ? 'wallpaper' : 'thumb'
          })
        });
        const data = await res.json();
        if (data.success && data.url) {
          setFormData((prev) => ({
            ...prev,
            [field]: data.url,
            ...(field === 'characterArt' && !prev.characterThumbnail ? { characterThumbnail: data.url } : {})
          }));
        }
      } catch (err) {
        console.warn('Server upload fallback to base64');
      } finally {
        setUploadLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Palette Pick
  const handleApplyPalette = (palette) => {
    setFormData((prev) => ({
      ...prev,
      accentColor: palette.accent,
      glowColor: palette.glow,
      elementIcon: palette.icon,
      chipActive: `bg-gradient-to-r from-[${palette.accent}] to-indigo-600 text-white font-bold shadow-[0_0_18px_${palette.glow}]`,
      fabBg: `bg-gradient-to-tr from-[${palette.accent}] via-amber-500 to-cyan-400 text-white shadow-[0_0_25px_${palette.glow}]`,
      badgeBg: `bg-slate-950/80 border-[${palette.accent}]/60 text-white`
    }));
  };

  // Handle Save Theme
  const handleSaveThemeSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter a theme title.');
      return;
    }

    const themeId = editingThemeId || formData.id || (formData.title.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now().toString(36).slice(-4));

    const finalTheme = {
      ...formData,
      id: themeId,
      characterWatermark: formData.characterArt,
      characterThumbnail: formData.characterThumbnail || formData.characterArt,
      updated_at: new Date().toISOString()
    };

    setIsSaving(true);
    await saveCustomTheme(finalTheme);
    setIsSaving(false);
    setSaveSuccessMsg(`Theme "${finalTheme.title}" published and activated successfully!`);

    setTimeout(() => {
      setSaveSuccessMsg('');
      setActiveAdminTab('manage');
    }, 1500);
  };

  // Filtered themes list
  const themeList = Object.values(allThemes || {}).filter((t) => {
    const matchesCat = categoryFilter === 'all' || t.category === categoryFilter;
    const matchesQ =
      !themeSearch ||
      t.title?.toLowerCase().includes(themeSearch.toLowerCase()) ||
      t.characterName?.toLowerCase().includes(themeSearch.toLowerCase());
    return matchesCat && matchesQ;
  });

  if (!showAdminModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn"
      onClick={() => setShowAdminModal(false)}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl overflow-hidden shadow-2xl border border-purple-500/30 bg-[#0e0c1a] text-slate-100 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ===================== IF NOT LOGGED IN: ADMIN LOGIN GATE ===================== */}
        {!isAdminLoggedIn ? (
          <div className="p-6 sm:p-10 flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto my-auto">
            <div className="relative">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-[0_0_30px_rgba(168,85,247,0.5)]">
                <Shield className="w-10 h-10" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-[#0e0c1a] flex items-center justify-center text-black">
                <Lock className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-black text-white tracking-wide">
                SUTRAA Admin Studio
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                Authorized access to add, edit, and publish new Movie & Anime themes, wallpapers, and character layouts.
              </p>
            </div>

            {loginError && (
              <div className="w-full p-3 rounded-xl bg-red-950/80 border border-red-500/60 text-red-200 text-xs text-left flex items-center gap-2">
                <span className="text-base">⚠️</span>
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="w-full space-y-3.5 text-left">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Admin Username:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin"
                    required
                    className="w-full bg-[#18142c] border border-purple-900/60 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Admin Passcode / Password:
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password..."
                    required
                    className="w-full bg-[#18142c] border border-purple-900/60 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Demo Credentials Helper Pill */}
              <div
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin123');
                }}
                className="cursor-pointer p-2 rounded-xl bg-purple-950/40 border border-purple-800/40 text-[11px] text-purple-300 flex items-center justify-between hover:bg-purple-900/40 transition-colors"
                title="Click to fill default credentials"
              >
                <span>🔑 Default: <strong className="text-white">admin</strong> / <strong className="text-white">admin123</strong></span>
                <span className="text-[10px] text-cyan-400 font-bold">Auto-Fill</span>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="w-1/3 py-2.5 rounded-xl border border-slate-700 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-2/3 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-purple-900/40 flex items-center justify-center gap-2 transition-all"
                >
                  {isLoggingIn ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
                  <span>Sign In as Admin</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* ===================== LOGGED IN ADMIN STUDIO DASHBOARD ===================== */
          <>
            {/* Top Studio Header */}
            <div className="px-5 py-3.5 border-b border-purple-900/50 bg-[#140e26] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-sm sm:text-base text-white tracking-wide truncate">
                      SUTRAA Admin Studio
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
                      👑 Super Admin
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    Manage newly released movies, anime themes, and real-time dashboard layouts.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleStartNewTheme}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Theme</span>
                </button>

                <button
                  onClick={logoutAdmin}
                  className="p-2 rounded-xl border border-red-900/40 hover:bg-red-950/40 text-red-400 hover:text-red-300 text-xs transition-colors"
                  title="Logout Admin"
                >
                  <LogOut className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setShowAdminModal(false)}
                  className="p-2 rounded-xl border border-slate-700 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                  title="Close Studio"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="px-5 py-2 border-b border-purple-950/40 bg-[#100b20] flex items-center gap-2 overflow-x-auto shrink-0">
              <button
                onClick={() => setActiveAdminTab('manage')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeAdminTab === 'manage'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>All Themes ({themeList.length})</span>
              </button>

              <button
                onClick={() => setActiveAdminTab('editor')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeAdminTab === 'editor'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>{editingThemeId ? 'Edit Theme' : '➕ Add New Movie/Anime'}</span>
              </button>
            </div>

            {/* Notification Alert Message */}
            {saveSuccessMsg && (
              <div className="px-5 py-2 bg-emerald-950/90 border-b border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2 animate-fadeIn shrink-0">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            {/* Studio Body Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* ===================== TAB 1: ALL THEMES LIST ===================== */}
              {activeAdminTab === 'manage' && (
                <div className="space-y-4">
                  {/* Filter Toolbar */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                      {['all', 'movies', 'anime', 'seasonal', 'classic'].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setCategoryFilter(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap transition-all ${
                            categoryFilter === cat
                              ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow'
                              : 'bg-white/5 hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          {cat === 'all' ? 'All Categories' : cat}
                        </button>
                      ))}
                    </div>

                    {/* Search Bar */}
                    <div className="relative min-w-[200px]">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search movie or anime..."
                        value={themeSearch}
                        onChange={(e) => setThemeSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#18132e] border border-purple-900/60 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Themes Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {themeList.map((theme) => {
                      const isActive = activeThemeId === theme.id;
                      const isCustom = !!customThemes[theme.id];

                      return (
                        <div
                          key={theme.id}
                          className={`rounded-2xl border p-3.5 backdrop-blur-md transition-all relative overflow-hidden flex flex-col justify-between gap-3 ${
                            isActive
                              ? 'bg-[#1a1236]/90 border-cyan-400 ring-2 ring-cyan-400/40 shadow-xl'
                              : 'bg-[#150f29]/80 border-purple-900/40 hover:border-purple-600/60 hover:bg-[#1a1333]'
                          }`}
                        >
                          {/* Banner & Header */}
                          <div className="flex items-start gap-3">
                            <img
                              src={theme.characterThumbnail || theme.characterArt}
                              alt={theme.title}
                              className="w-14 h-14 rounded-xl object-cover border shadow-md shrink-0"
                              style={{ borderColor: theme.accentColor || '#38bdf8' }}
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-base">{theme.elementIcon || '🎬'}</span>
                                <h4 className="text-sm font-bold text-white truncate">
                                  {theme.title}
                                </h4>
                                {isActive && (
                                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-cyan-500 text-black shrink-0">
                                    LIVE
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1">
                                <span className="uppercase font-semibold tracking-wider text-cyan-300">
                                  {theme.category}
                                </span>
                                <span>•</span>
                                <span className="truncate">{theme.characterName}</span>
                              </div>

                              <p className="text-[11px] text-slate-300 italic truncate">
                                "{theme.quote}"
                              </p>
                            </div>
                          </div>

                          {/* Color Palette Indicators & Actions */}
                          <div className="flex items-center justify-between pt-2 border-t border-white/5">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-4 h-4 rounded-full border border-white/30 shadow-sm"
                                style={{ backgroundColor: theme.accentColor }}
                                title={`Accent: ${theme.accentColor}`}
                              />
                              <span className="text-[10px] font-mono text-slate-400">
                                {theme.accentColor}
                              </span>
                              {isCustom && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-900/60 text-purple-300 border border-purple-500/30">
                                  Custom
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {!isActive && (
                                <button
                                  onClick={() => updateActiveTheme(theme.id)}
                                  className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] transition-colors"
                                >
                                  Apply
                                </button>
                              )}

                              <button
                                onClick={() => handleEditTheme(theme)}
                                className="p-1.5 rounded-lg border border-slate-700 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                                title="Edit Theme"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {isCustom && (
                                <button
                                  onClick={() => {
                                    if (confirm(`Delete custom theme "${theme.title}"?`)) {
                                      deleteCustomTheme(theme.id);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg border border-red-900/60 hover:bg-red-950/60 text-red-400 hover:text-red-300 transition-colors"
                                  title="Delete Custom Theme"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ===================== TAB 2: ADD / EDIT THEME FORM ===================== */}
              {activeAdminTab === 'editor' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Input Form Controls (7 cols) */}
                  <form onSubmit={handleSaveThemeSubmit} className="lg:col-span-7 space-y-4">
                    <div className="p-4 rounded-2xl bg-[#140e28] border border-purple-900/40 space-y-3.5">
                      <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        <span>1. Theme Identity & Category</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Category:
                          </label>
                          <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                          >
                            <option value="movies">🍿 Movies Dashboard</option>
                            <option value="anime">🎴 Anime Dashboard</option>
                            <option value="seasonal">🌸 Seasonal Design</option>
                            <option value="classic">💬 Classic SUTRAA</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Theme Title:
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Gladiator II (Colosseum)"
                            value={formData.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFormData({
                                ...formData,
                                title: val,
                                ...(editingThemeId ? {} : { id: val.toLowerCase().replace(/[^a-z0-9]/g, '_') })
                              });
                            }}
                            required
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Badge Text:
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Blockbuster Movie / Friday Feature"
                            value={formData.badgeText}
                            onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Hero / Character Name:
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Lucius Verus / Denji"
                            value={formData.characterName}
                            onChange={(e) => setFormData({ ...formData, characterName: e.target.value })}
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                          Quote / Iconic Catchphrase:
                        </label>
                        <input
                          type="text"
                          placeholder='e.g. "What we do in life echoes in eternity."'
                          value={formData.quote}
                          onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                          className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Action Button Label:
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Battle / Sprint / Hinokami"
                            value={formData.actionButtonText}
                            onChange={(e) => setFormData({ ...formData, actionButtonText: e.target.value })}
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Element Icon / Rune:
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={formData.elementIcon}
                              onChange={(e) => setFormData({ ...formData, elementIcon: e.target.value })}
                              className="w-16 bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-center text-sm text-white outline-none focus:border-cyan-400"
                            />
                            <div className="flex items-center gap-1 overflow-x-auto py-1 flex-1">
                              {PRESET_ICONS.map((ic) => (
                                <button
                                  key={ic}
                                  type="button"
                                  onClick={() => setFormData({ ...formData, elementIcon: ic })}
                                  className={`p-1.5 rounded-lg text-xs hover:bg-white/10 ${
                                    formData.elementIcon === ic ? 'bg-white/20 ring-1 ring-cyan-400' : ''
                                  }`}
                                >
                                  {ic}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Colors & Palette Section */}
                    <div className="p-4 rounded-2xl bg-[#140e28] border border-purple-900/40 space-y-3.5">
                      <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Palette className="w-4 h-4" />
                        <span>2. Color Palette & Neon Glow</span>
                      </h4>

                      <div>
                        <span className="text-[10px] text-slate-400 block mb-1.5">
                          Quick Presets:
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          {PRESET_PALETTES.map((p) => (
                            <button
                              key={p.name}
                              type="button"
                              onClick={() => handleApplyPalette(p)}
                              className="px-2.5 py-1 rounded-xl text-xs font-semibold border border-white/10 flex items-center gap-1.5 hover:scale-105 transition-transform"
                              style={{ backgroundColor: `${p.accent}20`, borderColor: p.accent }}
                            >
                              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.accent }} />
                              <span className="text-white text-[11px]">{p.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Accent Color:
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={formData.accentColor}
                              onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                              className="w-10 h-9 rounded-xl bg-transparent cursor-pointer border border-white/20 p-0.5"
                            />
                            <input
                              type="text"
                              value={formData.accentColor}
                              onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                              className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-cyan-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                            Glow Shadow Aura:
                          </label>
                          <input
                            type="text"
                            value={formData.glowColor}
                            onChange={(e) => setFormData({ ...formData, glowColor: e.target.value })}
                            placeholder="rgba(56, 189, 248, 0.45)"
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Artwork Images Section */}
                    <div className="p-4 rounded-2xl bg-[#140e28] border border-purple-900/40 space-y-3.5">
                      <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4" />
                        <span>3. Artwork & Wallpaper Images</span>
                      </h4>

                      {/* Main Full-Bleed Wallpaper */}
                      <div>
                        <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                          Full Wallpaper Artwork:
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            placeholder="Paste image URL (https://...)"
                            value={formData.characterArt}
                            onChange={(e) => setFormData({ ...formData, characterArt: e.target.value })}
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                          />
                          <label className="px-3 py-2 rounded-xl bg-purple-900/50 hover:bg-purple-900/80 border border-purple-500/40 text-xs font-bold text-purple-200 cursor-pointer flex items-center justify-center gap-1.5 shrink-0 transition-colors">
                            <Upload className="w-4 h-4" />
                            <span>Browse Local Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleLocalImageUpload(e, 'characterArt')}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Character Thumbnail / Avatar */}
                      <div>
                        <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                          Attached Character Thumbnail:
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            placeholder="Optional square face avatar (or uses wallpaper)"
                            value={formData.characterThumbnail}
                            onChange={(e) => setFormData({ ...formData, characterThumbnail: e.target.value })}
                            className="w-full bg-[#1b1436] border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                          />
                          <label className="px-3 py-2 rounded-xl bg-purple-900/50 hover:bg-purple-900/80 border border-purple-500/40 text-xs font-bold text-purple-200 cursor-pointer flex items-center justify-center gap-1.5 shrink-0 transition-colors">
                            <Upload className="w-4 h-4" />
                            <span>Browse Avatar</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleLocalImageUpload(e, 'characterThumbnail')}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Submit Actions */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveAdminTab('manage')}
                        className="py-3 px-5 rounded-xl border border-slate-700 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold text-xs shadow-xl shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                      >
                        {isSaving ? <RefreshCw className="w-4 h-4 animate-spin text-black" /> : <Sparkles className="w-4 h-4 text-black" />}
                        <span>Publish Theme to SUTRAA Live</span>
                      </button>
                    </div>
                  </form>

                  {/* Right: Live Interactive Mobile Preview (5 cols) */}
                  <div className="lg:col-span-5 flex flex-col items-center">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Live Mobile Preview</span>
                    </span>

                    {/* Phone Frame */}
                    <div className="w-[280px] h-[580px] rounded-[36px] p-2.5 bg-black border-4 border-slate-800 shadow-2xl relative flex flex-col overflow-hidden select-none">
                      {/* Dynamic Background Artwork */}
                      <div
                        className="absolute inset-0 bg-cover bg-center transition-all"
                        style={{
                          backgroundImage: `url(${formData.characterArt || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80'})`,
                          opacity: 0.92
                        }}
                      />

                      {/* Top & Bottom Vignettes */}
                      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/90 pointer-events-none" />

                      {/* Header bar preview */}
                      <div className="relative z-10 pt-2 px-2 pb-1.5 border-b border-white/10 backdrop-blur-md flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-black text-xs">
                            S
                          </div>
                          <span className="font-extrabold text-xs text-white tracking-wider">
                            SUTRAA
                          </span>
                        </div>

                        {/* Top Theme Pill */}
                        <div
                          className="px-2 py-0.5 rounded-full border text-[9px] font-bold flex items-center gap-1"
                          style={{
                            backgroundColor: 'rgba(20, 10, 30, 0.85)',
                            borderColor: formData.accentColor,
                            boxShadow: `0 0 10px ${formData.glowColor}`
                          }}
                        >
                          <span>{formData.elementIcon || '🍿'}</span>
                          <span className="truncate max-w-[85px] text-white">
                            {formData.title || 'New Theme'}
                          </span>
                        </div>
                      </div>

                      {/* Filter Pills preview */}
                      <div className="relative z-10 px-2 py-1.5 flex items-center gap-1 overflow-x-hidden">
                        <div
                          className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-white shadow-sm"
                          style={{
                            background: `linear-gradient(135deg, ${formData.accentColor}, #4f46e5)`
                          }}
                        >
                          All
                        </div>
                        <div className="px-2 py-0.5 rounded-full text-[9px] bg-white/5 border border-white/10 text-slate-300">
                          Unread
                        </div>
                        <div className="px-2 py-0.5 rounded-full text-[9px] bg-white/5 border border-white/10 text-slate-300">
                          Groups
                        </div>
                      </div>

                      {/* Dummy Chats List Preview */}
                      <div className="relative z-10 flex-1 px-2 py-1 space-y-1 overflow-hidden">
                        {[
                          { name: 'Priya Sharma', msg: 'Can we talk for a while?', time: '8:53 AM' },
                          { name: 'chhaya', msg: 'join in twitter', time: '8:53 AM' },
                          { name: 'SUTRAA Team', msg: 'Theme live preview active', time: 'Just now' }
                        ].map((c, i) => (
                          <div key={i} className="flex items-center gap-2 p-1.5 rounded-xl bg-white/[0.03] backdrop-blur-[1px]">
                            <div className="w-7 h-7 rounded-full bg-slate-800 text-white font-bold text-[9px] flex items-center justify-center shrink-0 border border-white/10">
                              {c.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-white truncate">{c.name}</span>
                                <span className="text-[8px] text-slate-400">{c.time}</span>
                              </div>
                              <p className="text-[9px] text-slate-300 truncate">{c.msg}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Floating Action Button (FAB) Preview */}
                      <div
                        className="absolute bottom-14 right-4 z-20 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xl"
                        style={{
                          background: `linear-gradient(135deg, ${formData.accentColor}, #6366f1, #a855f7)`,
                          boxShadow: `0 0 16px ${formData.glowColor}`
                        }}
                      >
                        <MessageSquarePlus className="w-5 h-5 text-white" />
                      </div>

                      {/* Bottom Nav Bar Preview */}
                      <div className="relative z-10 p-1.5 border-t border-white/10 bg-black/80 backdrop-blur-md flex items-center justify-around text-slate-400 text-[8px]">
                        <div className="flex flex-col items-center" style={{ color: formData.accentColor }}>
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="font-bold">Chats</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <Radio className="w-3.5 h-3.5" />
                          <span>Updates</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <Users className="w-3.5 h-3.5" />
                          <span>Groups</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Calls</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <Settings className="w-3.5 h-3.5" />
                          <span>Settings</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
