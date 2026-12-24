// SUTRAA Comprehensive Themes & Character Wallpapers Engine
// Built exactly following the SUTRAA Dynamic Themes & Characters Specification

export const THEMES = {
  // 1. Blade Runner 2049 (Movie Dashboard)
  blade_runner: {
    id: 'blade_runner',
    category: 'movies',
    title: 'Blade Runner 2049',
    badgeText: 'Blockbuster',
    characterName: 'Officer K (Blade Runner)',
    quote: '"All those moments will be lost in time, like tears in rain."',
    accentColor: '#38bdf8', // Neon Cyan
    glowColor: 'rgba(56, 189, 248, 0.35)',
    elementIcon: '⚡',
    badgeEffect: 'Neon Noir Scanline',
    bgBase: 'bg-[#080d1a]',
    bgCard: 'bg-[#0d1627]/90 border-cyan-900/40',
    headerBg: 'bg-[#0a1120]/95 border-b border-cyan-950/60',
    chipActive: 'bg-gradient-to-r from-cyan-600 to-blue-700 text-white shadow-cyan-900/40',
    fabBg: 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.5)]',
    badgeBg: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
    characterArt: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
  },

  // 2. Cyberpunk Edgerunners (Anime Saturday Feature)
  edgerunners: {
    id: 'edgerunners',
    category: 'anime',
    title: 'Cyberpunk Edgerunners (Night City)',
    badgeText: 'Today (Saturday Feature)',
    characterName: 'David Martinez & Lucy',
    quote: '"I\'m gonna take you to the moon, I promise."',
    accentColor: '#eab308', // Cyber Neon Yellow & Purple
    glowColor: 'rgba(234, 179, 8, 0.35)',
    elementIcon: '⚡',
    badgeEffect: 'Sandevistan Afterimage',
    bgBase: 'bg-[#0b0314]',
    bgCard: 'bg-[#180928]/90 border-yellow-500/30',
    headerBg: 'bg-[#12051f]/95 border-b border-purple-900/50',
    chipActive: 'bg-gradient-to-r from-yellow-400 to-purple-600 text-black font-bold shadow-yellow-500/30',
    fabBg: 'bg-gradient-to-tr from-yellow-400 to-fuchsia-600 text-black font-bold shadow-[0_0_22px_rgba(234,179,8,0.6)]',
    badgeBg: 'bg-purple-950/70 border-yellow-400/40 text-yellow-300',
    characterArt: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
  },

  // 3. Makoto Shinkai / Your Name (Anime Sunday Feature)
  your_name: {
    id: 'your_name',
    category: 'anime',
    title: 'Makoto Shinkai (Your Name)',
    badgeText: 'Sunday Feature',
    characterName: 'Taki Tachibana & Mitsuha Miyamizu',
    quote: '"I feel like I\'m always searching for someone, or something."',
    accentColor: '#c084fc', // Twilight Comet Violet
    glowColor: 'rgba(192, 132, 252, 0.35)',
    elementIcon: '☄️',
    badgeEffect: 'Twilight Stardust Trail',
    bgBase: 'bg-[#0a0c1e]',
    bgCard: 'bg-[#121633]/90 border-purple-800/40',
    headerBg: 'bg-[#0f1228]/95 border-b border-purple-950/70',
    chipActive: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-purple-900/40',
    fabBg: 'bg-gradient-to-tr from-indigo-500 to-pink-500 text-white shadow-[0_0_20px_rgba(192,132,252,0.5)]',
    badgeBg: 'bg-purple-950/60 border-purple-400/40 text-purple-200',
    characterArt: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },

  // 4. Studio Ghibli (Anime Monday Feature)
  ghibli: {
    id: 'ghibli',
    category: 'anime',
    title: 'Studio Ghibli (Totoro & Spirited Away)',
    badgeText: 'Monday Feature',
    characterName: 'Neighbor Totoro & Chihiro',
    quote: '"Trees and people used to be good friends."',
    accentColor: '#10b981', // Meadow Emerald
    glowColor: 'rgba(16, 185, 129, 0.35)',
    elementIcon: '🍃',
    badgeEffect: 'Gentle Meadow Breeze',
    bgBase: 'bg-[#061510]',
    bgCard: 'bg-[#0c2219]/90 border-emerald-800/40',
    headerBg: 'bg-[#091d15]/95 border-b border-emerald-950/70',
    chipActive: 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-emerald-900/40',
    fabBg: 'bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]',
    badgeBg: 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200',
    characterArt: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
  },

  // 5. Demon Slayer / Kimetsu no Yaiba
  demon_slayer: {
    id: 'demon_slayer',
    category: 'anime',
    title: 'Demon Slayer (Hinokami Kagura)',
    badgeText: 'Sun Breathing',
    characterName: 'Tanjiro Kamado (Hinokami)',
    quote: '"Set your heart ablaze! Go beyond your limits!"',
    accentColor: '#ef4444', // Hinokami Sun Flame Crimson Red
    secondaryColor: '#10b981', // Checkered Haori Green
    glowColor: 'rgba(239, 68, 68, 0.55)',
    elementIcon: '🔥',
    badgeEffect: 'Hinokami Sun Flame Arc',
    bgBase: 'bg-[#120504]',
    bgCard: 'bg-[#1e0a07]/85 border-red-500/40',
    headerBg: 'bg-[#180705]/95 border-b border-red-950/60',
    chipActive: 'bg-gradient-to-r from-[#dc2626] via-[#ea580c] to-[#10b981] text-white font-bold shadow-[0_0_18px_rgba(220,38,38,0.6)]',
    fabBg: 'bg-gradient-to-tr from-[#dc2626] via-[#ea580c] to-[#fbbf24] text-white shadow-[0_0_25px_rgba(239,68,68,0.7)]',
    badgeBg: 'bg-red-950/80 border-red-500/60 text-red-200',
    characterArt: '/demon_slayer_bg.jpg',
    characterWatermark: '/demon_slayer_bg.jpg',
    characterThumbnail: '/demon_slayer_thumb.png',
  },

  // 6. Solo Leveling (Anime Wednesday Feature)
  solo_leveling: {
    id: 'solo_leveling',
    category: 'anime',
    title: 'Solo Leveling (Shadow Monarch)',
    badgeText: 'Wednesday Feature',
    characterName: 'Sung Jin-woo (Shadow Monarch)',
    quote: '"Arise... I am the Monarch of Shadows."',
    accentColor: '#a855f7', // Electric Monarch Purple
    secondaryColor: '#38bdf8', // Shadow Cyan
    glowColor: 'rgba(168, 85, 247, 0.65)',
    elementIcon: '👑',
    badgeEffect: 'Shadow Extraction "Arise"',
    bgBase: 'bg-[#060410]',
    bgCard: 'bg-[#0e0c24]/80 border-purple-500/40',
    headerBg: 'bg-[#0a0618]/95 border-b border-purple-950/60',
    chipActive: 'bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white font-bold shadow-[0_0_18px_rgba(139,92,246,0.6)]',
    fabBg: 'bg-gradient-to-br from-[#38bdf8] via-[#6366f1] to-[#a855f7] text-white shadow-[0_0_25px_rgba(56,189,248,0.7)]',
    badgeBg: 'bg-purple-950/80 border-purple-500/60 text-purple-200',
    characterArt: '/solo_leveling_bg.jpg',
    characterWatermark: '/solo_leveling_bg.jpg',
    characterThumbnail: '/solo_leveling_thumb.png',
  },

  // Naruto Shippuden (Valley of the End - Rasengan vs Chidori)
  naruto: {
    id: 'naruto',
    category: 'anime',
    title: 'Naruto Shippuden (Valley of the End)',
    badgeText: 'Legendary Clash',
    characterName: 'Naruto Uzumaki & Sasuke Uchiha',
    quote: '"I will never give up... That is my ninja way!"',
    accentColor: '#f97316', // Sage Flame Orange
    secondaryColor: '#38bdf8', // Rasengan / Chidori Cyan
    glowColor: 'rgba(249, 115, 22, 0.55)',
    elementIcon: '🌀',
    badgeEffect: 'Rasengan & Chidori Clash',
    bgBase: 'bg-[#0e0703]',
    bgCard: 'bg-[#1b0d06]/85 border-orange-500/40',
    headerBg: 'bg-[#140804]/95 border-b border-orange-950/60',
    chipActive: 'bg-gradient-to-r from-[#ea580c] via-[#f97316] to-[#0284c7] text-white font-bold shadow-[0_0_18px_rgba(249,115,22,0.6)]',
    fabBg: 'bg-gradient-to-tr from-[#ea580c] via-[#f97316] to-[#38bdf8] text-white shadow-[0_0_25px_rgba(249,115,22,0.7)]',
    badgeBg: 'bg-orange-950/80 border-orange-500/60 text-orange-200',
    characterArt: '/naruto_bg.jpg',
    characterWatermark: '/naruto_bg.jpg',
    characterThumbnail: '/naruto_thumb.png',
  },

  // 7. Seasonal Design (Sakura Blossom)
  seasonal: {
    id: 'seasonal',
    category: 'seasonal',
    title: 'Seasonal Sakura Spring',
    badgeText: 'Real-Time Seasonal',
    characterName: 'Spring Cherry Spirit',
    quote: '"Petals dancing softly in the April breeze."',
    accentColor: '#f43f5e',
    glowColor: 'rgba(244, 63, 94, 0.35)',
    elementIcon: '🌸',
    badgeEffect: 'Drifting Sakura Petals',
    bgBase: 'bg-[#170a12]',
    bgCard: 'bg-[#26101f]/90 border-pink-900/40',
    headerBg: 'bg-[#1d0b17]/95 border-b border-pink-950/70',
    chipActive: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-pink-900/40',
    fabBg: 'bg-gradient-to-tr from-pink-500 to-rose-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)]',
    badgeBg: 'bg-pink-950/60 border-pink-500/40 text-pink-200',
    characterArt: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1528164344705-475426879c0d?auto=format&fit=crop&w=1200&q=80',
  },

  // 8. Normal Classic SUTRAA
  classic: {
    id: 'classic',
    category: 'classic',
    title: 'Normal (Classic SUTRAA)',
    badgeText: 'Authentic',
    characterName: 'SUTRAA Core Engine',
    quote: '"Minimal, lightning fast, distraction-free messaging."',
    accentColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.3)',
    elementIcon: '🌿',
    badgeEffect: 'Quantum Cyber Grid',
    bgBase: 'bg-[#0c1317]',
    bgCard: 'bg-[#162229]/90 border-slate-700/40',
    headerBg: 'bg-[#111b21]/95 border-b border-slate-800',
    chipActive: 'bg-[#00a884] text-white shadow-[#00a884]/30',
    fabBg: 'bg-[#00a884] text-black font-semibold shadow-[0_0_18px_rgba(0,168,132,0.4)]',
    badgeBg: 'bg-emerald-950/50 border-emerald-600/30 text-emerald-300',
    characterArt: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
  },

  // Extra Blockbuster Movies
  dune: {
    id: 'dune',
    category: 'movies',
    title: 'Dune: Part Two (Arrakis)',
    badgeText: 'Epic Sci-Fi',
    characterName: 'Paul Atreides (Muad\'Dib)',
    quote: '"Fear is the mind-killer. Long live the fighters."',
    accentColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.35)',
    elementIcon: '⏳',
    badgeEffect: 'Spice Desert Shimmer',
    bgBase: 'bg-[#140b03]',
    bgCard: 'bg-[#221307]/90 border-amber-900/40',
    headerBg: 'bg-[#1b0e04]/95 border-b border-amber-950/70',
    chipActive: 'bg-gradient-to-r from-amber-600 to-orange-700 text-white shadow-amber-900/40',
    fabBg: 'bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow-[0_0_20px_rgba(245,158,11,0.5)]',
    badgeBg: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
    characterArt: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
  },

  dark_knight: {
    id: 'dark_knight',
    category: 'movies',
    title: 'The Dark Knight (Gotham)',
    badgeText: 'Legendary Noir',
    characterName: 'Bruce Wayne (Batman)',
    quote: '"It\'s not who I am underneath, but what I do that defines me."',
    accentColor: '#64748b',
    glowColor: 'rgba(100, 116, 139, 0.35)',
    elementIcon: '🦇',
    badgeEffect: 'Bat-Signal Fog',
    bgBase: 'bg-[#030712]',
    bgCard: 'bg-[#0f172a]/90 border-slate-700/40',
    headerBg: 'bg-[#0b1120]/95 border-b border-slate-900',
    chipActive: 'bg-gradient-to-r from-slate-600 to-zinc-700 text-white shadow-slate-900/40',
    fabBg: 'bg-gradient-to-tr from-slate-500 to-zinc-600 text-white shadow-[0_0_20px_rgba(100,116,139,0.5)]',
    badgeBg: 'bg-slate-900/80 border-slate-600/40 text-slate-300',
    characterArt: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
  },

  // Extra Seasonal Themes
  autumn: {
    id: 'autumn',
    category: 'seasonal',
    title: 'Autumn Maple Glow',
    badgeText: 'Real-Time Seasonal',
    characterName: 'Golden Leaf Traveler',
    quote: '"Golden leaves, warm chai, and cozy conversations."',
    accentColor: '#ea580c',
    glowColor: 'rgba(234, 88, 12, 0.35)',
    elementIcon: '🍂',
    badgeEffect: 'Swirling Maple Leaves',
    bgBase: 'bg-[#180903]',
    bgCard: 'bg-[#291208]/90 border-orange-900/40',
    headerBg: 'bg-[#200e06]/95 border-b border-orange-950/70',
    chipActive: 'bg-gradient-to-r from-orange-600 to-amber-700 text-white shadow-orange-900/40',
    fabBg: 'bg-gradient-to-tr from-orange-500 to-amber-600 text-white shadow-[0_0_20px_rgba(234,88,12,0.5)]',
    badgeBg: 'bg-orange-950/60 border-orange-500/40 text-orange-200',
    characterArt: 'https://images.unsplash.com/photo-1476820865390-c52aeebb9891?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1476820865390-c52aeebb9891?auto=format&fit=crop&w=1200&q=80',
  },

  winter: {
    id: 'winter',
    category: 'seasonal',
    title: 'Winter Wonderland',
    badgeText: 'Real-Time Seasonal',
    characterName: 'Frost Guardian',
    quote: '"Crisp morning air and sparkling crystal snowflakes."',
    accentColor: '#0ea5e9',
    glowColor: 'rgba(14, 165, 233, 0.35)',
    elementIcon: '❄️',
    badgeEffect: 'Gentle Snowfall Frost',
    bgBase: 'bg-[#03131e]',
    bgCard: 'bg-[#062033]/90 border-sky-900/40',
    headerBg: 'bg-[#041a29]/95 border-b border-sky-950/70',
    chipActive: 'bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-sky-900/40',
    fabBg: 'bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-[0_0_20px_rgba(14,165,233,0.5)]',
    badgeBg: 'bg-sky-950/60 border-sky-500/40 text-sky-200',
    characterArt: 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1200&q=80',
  },

  // Extra Popular Anime
  jjk: {
    id: 'jjk',
    category: 'anime',
    title: 'Jujutsu Kaisen (Infinite Void)',
    badgeText: 'Domain Expansion',
    characterName: 'Gojo Satoru (Limitless)',
    quote: '"Throughout heaven and earth, I alone am the honored one."',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    elementIcon: '🌀',
    badgeEffect: 'Hollow Purple Surge',
    bgBase: 'bg-[#030b14]',
    bgCard: 'bg-[#081829]/90 border-cyan-800/40',
    headerBg: 'bg-[#051220]/95 border-b border-cyan-950/70',
    chipActive: 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 text-white shadow-cyan-900/50',
    fabBg: 'bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-[0_0_22px_rgba(56,189,248,0.6)]',
    badgeBg: 'bg-cyan-950/70 border-cyan-500/50 text-cyan-200',
    characterArt: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
    characterWatermark: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
  }
};

// Helper to combine built-in themes with admin custom themes
export const getAllThemes = (customThemes = {}) => {
  return {
    ...THEMES,
    ...(customThemes || {})
  };
};

// Helper to get active theme object with custom wallpaper overrides and custom themes
export const getActiveTheme = (themeId, customWallpapers = {}, customThemes = {}) => {
  const allThemes = getAllThemes(customThemes);
  const base = allThemes[themeId] || allThemes.solo_leveling || THEMES.solo_leveling;
  const custom = customWallpapers[themeId];
  return {
    ...base,
    characterArt: custom?.characterArt || base.characterArt,
    characterWatermark: custom?.characterWatermark || base.characterWatermark || base.characterArt,
    characterThumbnail: base.characterThumbnail || custom?.characterArt || base.characterArt,
    wallpaperUrl: custom?.characterWatermark || base.characterWatermark || base.characterArt,
    name: base.title,
    designId: base.category,
    isThemed: base.id !== 'classic'
  };
};

// Legacy compatibility for any components still using getActiveDashboardDetails
export const getActiveDashboardDetails = (designId, subThemeId = 'auto', customWallpapers = {}) => {
  // Check if designId directly matches a theme key
  if (THEMES[designId]) {
    return getActiveTheme(designId, customWallpapers);
  }
  // If subThemeId matches a theme key
  if (subThemeId && subThemeId !== 'auto' && THEMES[subThemeId]) {
    return getActiveTheme(subThemeId, customWallpapers);
  }
  // Map category to a default theme
  if (designId === 'movies') return getActiveTheme('blade_runner', customWallpapers);
  if (designId === 'anime') return getActiveTheme('solo_leveling', customWallpapers);
  if (designId === 'seasonal') return getActiveTheme('seasonal', customWallpapers);
  return getActiveTheme('classic', customWallpapers);
};
