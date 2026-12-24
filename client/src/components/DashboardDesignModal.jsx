import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import {
  Sparkles,
  X,
  Check,
  Image as ImageIcon,
  Upload,
  Shield,
  Palette,
  ChevronRight
} from 'lucide-react';

export default function DashboardDesignModal({ isOpen, onClose }) {
  const {
    THEMES,
    allThemes,
    activeThemeId,
    setActiveThemeId,
    currentTheme,
    setCustomWallpaperForTheme,
    setShowAdminModal,
    isAdminLoggedIn
  } = useChat();

  const fileInputRef = useRef(null);
  const [themeCategoryFilter, setThemeCategoryFilter] = useState('all');
  const [showCustomUrlInput, setShowCustomUrlInput] = useState(false);
  const [customInputUrl, setCustomInputUrl] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  if (!isOpen) return null;

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  // Select Theme
  const handleSelectTheme = (themeId) => {
    setActiveThemeId(themeId);
    const themesObj = allThemes || THEMES;
    showToast(`Applied ${themesObj[themeId]?.title || themeId}! ✨`);
  };

  // Apply custom URL wallpaper
  const handleCustomWallpaperApply = (e) => {
    if (e) e.preventDefault();
    if (!customInputUrl.trim()) return;
    setCustomWallpaperForTheme(activeThemeId, customInputUrl.trim());
    setCustomInputUrl('');
    setShowCustomUrlInput(false);
    showToast(`Custom wallpaper set for ${currentTheme?.title || 'theme'}! 🎨`);
  };

  // Upload local photo/wallpaper from device storage
  const handleLocalWallpaperUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      showToast('Image is too large (max 15MB)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setCustomWallpaperForTheme(activeThemeId, dataUrl);
      showToast(`Custom photo wallpaper applied to ${currentTheme?.title || 'theme'}! 📸✨`);
    };
    reader.onerror = () => {
      showToast('Failed to load image');
    };
    reader.readAsDataURL(file);
  };

  const categories = [
    { id: 'all', label: 'All Themes', icon: '✨' },
    { id: 'anime', label: 'Anime & Manga', icon: '🎴' },
    { id: 'movies', label: 'Movies & Sci-Fi', icon: '🍿' },
    { id: 'seasonal', label: 'Seasonal Nature', icon: '🌸' },
    { id: 'classic', label: 'Classic SUTRAA', icon: '💬' }
  ];

  const themesList = Object.values(allThemes || THEMES || {}).filter(
    (t) => themeCategoryFilter === 'all' || t.category === themeCategoryFilter
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md transition-all animate-fadeIn">
      {/* Hidden file input for custom wallpaper upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLocalWallpaperUpload}
        accept="image/*"
        className="hidden"
      />

      <div className="w-full max-w-lg max-h-[92vh] sm:max-h-[86vh] bg-[#090d16] border border-cyan-900/50 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom duration-300">
        
        {/* Subtle Ambient Decorative Header Glow */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, #38bdf8 0%, ${currentTheme?.accentColor || '#a855f7'} 50%, #10b981 100%)`
          }}
        />

        {/* Modal Top Header */}
        <div className="px-4 py-3.5 border-b border-slate-800/80 bg-[#0c1220]/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-sm">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
                <span>Theme & Wallpaper Studio</span>
                <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                  4K Ultra
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Choose any anime, blockbuster movie, or custom background
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Admin Studio entry button */}
            <button
              type="button"
              onClick={() => {
                onClose();
                setShowAdminModal(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-[10px] font-bold flex items-center gap-1 transition-all"
              title="Admin Theme Studio"
            >
              <Shield className="w-3 h-3 text-cyan-400" />
              <span className="hidden xs:inline">{isAdminLoggedIn ? 'Admin Studio' : 'Admin'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast confirmation */}
        {toastMsg && (
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold py-1.5 px-4 text-center shrink-0 animate-fadeIn">
            {toastMsg}
          </div>
        )}

        {/* Live Active Preview Banner (Hero Showcase) */}
        <div className="p-3 bg-black/40 border-b border-slate-800/80 shrink-0">
          <div
            className="w-full h-24 sm:h-28 rounded-2xl relative overflow-hidden border border-white/15 shadow-xl flex items-end p-3"
            style={{
              backgroundImage: `url(${currentTheme?.characterWatermark || currentTheme?.characterArt || currentTheme?.wallpaperUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 30%'
            }}
          >
            {/* Cinematic Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/20" />
            
            <div className="relative z-10 flex items-center justify-between w-full">
              <div className="space-y-0.5 min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold uppercase tracking-wider text-[9px]">
                    Current Theme
                  </span>
                  <span className="text-sm">{currentTheme?.elementIcon}</span>
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-white truncate drop-shadow-md">
                  {currentTheme?.title}
                </h4>
                <p className="text-[11px] text-slate-300 font-medium truncate drop-shadow">
                  {currentTheme?.characterName}
                </p>
              </div>

              {/* Quick actions for current wallpaper */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-semibold backdrop-blur-md flex items-center gap-1 transition-all active:scale-95 shadow"
                  title="Upload local wallpaper from device"
                >
                  <Upload className="w-3.5 h-3.5 text-cyan-300" />
                  <span className="hidden xs:inline">Upload Photo</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Carousel */}
        <div className="px-3 py-2 bg-[#090d16] border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {categories.map((cat) => {
            const isActive = themeCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setThemeCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-900/50 border border-cyan-400/40'
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Image URL / Upload Expandable Bar */}
        <div className="px-4 py-2 bg-black/30 border-b border-slate-800/60 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Wallpaper</span>
            </button>
            <span className="text-slate-600">•</span>
            <button
              type="button"
              onClick={() => setShowCustomUrlInput(!showCustomUrlInput)}
              className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Paste URL</span>
            </button>
          </div>

          <span className="text-[10px] text-slate-500">
            {themesList.length} Themes
          </span>
        </div>

        {/* Custom URL Input Dropdown */}
        {showCustomUrlInput && (
          <form
            onSubmit={handleCustomWallpaperApply}
            className="p-3 bg-black/60 border-b border-purple-900/50 flex items-center gap-2 animate-fadeIn shrink-0"
          >
            <input
              type="url"
              placeholder="Paste direct image URL (https://...)..."
              value={customInputUrl}
              onChange={(e) => setCustomInputUrl(e.target.value)}
              autoFocus
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold text-xs shadow shrink-0 hover:brightness-110 active:scale-95"
            >
              Apply URL
            </button>
          </form>
        )}

        {/* Theme Showcase Cards List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {themesList.map((theme) => {
            const isSelected = activeThemeId === theme.id;
            const bgImage = theme.characterWatermark || theme.characterArt || theme.wallpaperUrl;

            return (
              <div
                key={theme.id}
                onClick={() => handleSelectTheme(theme.id)}
                className={`relative rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer group ${
                  isSelected
                    ? 'border-cyan-400 shadow-[0_0_20px_rgba(56,189,248,0.35)] ring-2 ring-cyan-400/40 scale-[1.01]'
                    : 'border-white/10 hover:border-white/25 hover:scale-[1.005]'
                }`}
                style={{
                  backgroundImage: `url(${bgImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center 25%'
                }}
              >
                {/* Rich Glass Scrim Overlay */}
                <div
                  className={`w-full h-full p-3 sm:p-3.5 flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#070b14]/95 via-[#070b14]/85 to-[#070b14]/75'
                      : 'bg-gradient-to-r from-[#090d18]/92 via-[#090d18]/80 to-[#090d18]/65 group-hover:from-[#090d18]/85'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Character Squircle Thumbnail */}
                    <div className="relative shrink-0">
                      <img
                        src={theme.characterThumbnail || theme.characterArt}
                        alt={theme.characterName}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border border-white/20 shadow-md transition-transform group-hover:scale-105"
                      />
                      <span className="absolute -bottom-1 -right-1 text-sm bg-black/60 rounded-full px-1 py-0.2 backdrop-blur-sm border border-white/20">
                        {theme.elementIcon || '✨'}
                      </span>
                    </div>

                    {/* Theme Details */}
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                          {theme.title}
                        </h4>
                        {theme.badgeText && (
                          <span
                            className={`text-[9px] px-2 py-0.2 rounded-full border font-semibold ${
                              theme.badgeBg || 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                            }`}
                          >
                            {theme.badgeText}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-300 font-medium truncate">
                        {theme.characterName}
                      </p>

                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-[10px] text-slate-400 italic truncate max-w-[170px] sm:max-w-[220px]">
                          {theme.quote || theme.badgeEffect}
                        </span>
                        {/* Theme Accent Dot */}
                        <div
                          className="w-2 h-2 rounded-full shrink-0 shadow"
                          style={{ backgroundColor: theme.accentColor || '#38bdf8' }}
                          title="Theme Accent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Active Selection Indicator Badge */}
                  <div className="shrink-0 flex items-center">
                    {isSelected ? (
                      <span className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-[11px] shadow-[0_0_12px_rgba(56,189,248,0.6)] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-white/10 group-hover:bg-white/20 text-slate-300 group-hover:text-white font-semibold text-[10px] transition-colors">
                        Select
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Action Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800/80 bg-[#0a0e1a]/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">
              Selected Theme
            </span>
            <span className="text-xs font-bold text-cyan-300 truncate block">
              {currentTheme?.title}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Apply & Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}
