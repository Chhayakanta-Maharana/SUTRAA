import React from 'react';
import { useChat } from './context/ChatContext';
import AuthScreen from './components/AuthScreen';
import ChatsTab from './components/ChatsTab';
import ChatScreen from './components/ChatScreen';
import UpdatesTab from './components/UpdatesTab';
import CommunitiesTab from './components/CommunitiesTab';
import CallsTab from './components/CallsTab';
import ProfileSettingsTab from './components/ProfileSettingsTab';
import CallOverlay from './components/CallOverlay';
import StatusViewerModal from './components/StatusViewerModal';
import NewChatModal from './components/NewChatModal';
import AdminThemeStudioModal from './components/AdminThemeStudioModal';
import { MessageSquare, Disc, Users, Phone, Settings } from 'lucide-react';

function MainApp() {
  const {
    isAuthenticated,
    activeChat,
    activeTab,
    setActiveTab,
    activeCall,
    activeStory,
    isDarkMode,
    activeDashboard,
    currentTheme,
    wallpaperIntensity
  } = useChat();

  const theme = currentTheme || activeDashboard;
  const accentColor = theme?.accentColor || '#38bdf8';

  // If not logged in, show WhatsApp Mobile Onboarding & OTP Flow
  if (!isAuthenticated) {
    return (
      <div className={`w-full h-[100dvh] max-w-md mx-auto flex flex-col relative overflow-hidden shadow-2xl font-sans transition-colors ${
        isDarkMode ? 'dark bg-[#111b21] text-white' : 'bg-white text-gray-900'
      }`}>
        <AuthScreen />
      </div>
    );
  }

  const containerBg = theme?.bgBase || (isDarkMode ? 'bg-[#111b21]' : 'bg-white');

  return (
    <div className={`w-full h-[100dvh] max-w-md mx-auto flex flex-col relative overflow-hidden shadow-2xl font-sans transition-colors duration-500 ${
      isDarkMode ? 'dark text-white' : 'text-gray-900'
    } ${containerBg}`}>
      {/* Dynamic Themed Background Wallpaper & Aura */}
      {theme?.isThemed && (theme?.characterWatermark || theme?.characterArt || theme?.wallpaperUrl) && (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div
            className="w-full h-full bg-cover bg-center bg-no-repeat filter blur-[0.5px] transition-all duration-500"
            style={{
              backgroundImage: `url(${theme.characterWatermark || theme.characterArt || theme.wallpaperUrl})`,
              opacity: (wallpaperIntensity || 0.55) * 0.45
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(11,20,26,0.78) 0%, rgba(11,20,26,0.52) 45%, rgba(11,20,26,0.92) 100%)`
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${theme.glowColor || 'rgba(56, 189, 248, 0.35)'}, transparent 70%)`
            }}
          />
        </div>
      )}

      {/* Ambient Seasonal / Anime Floating Atmospheric Particles */}
      {activeDashboard?.ambientEmoji && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-25">
          <style>{`
            @keyframes driftDown {
              0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
              20% { opacity: 0.9; }
              80% { opacity: 0.9; }
              100% { transform: translateY(105vh) rotate(360deg); opacity: 0; }
            }
            .drift-1 { animation: driftDown 14s linear infinite; left: 10%; }
            .drift-2 { animation: driftDown 19s linear infinite 3s; left: 38%; }
            .drift-3 { animation: driftDown 12s linear infinite 7s; left: 65%; }
            .drift-4 { animation: driftDown 16s linear infinite 2s; left: 88%; }
          `}</style>
          <span className="absolute text-xl drift-1">{activeDashboard.ambientEmoji[0]}</span>
          <span className="absolute text-lg drift-2">{activeDashboard.ambientEmoji[1]}</span>
          <span className="absolute text-xl drift-3">{activeDashboard.ambientEmoji[2]}</span>
          <span className="absolute text-base drift-4">{activeDashboard.ambientEmoji[3] || activeDashboard.ambientEmoji[0]}</span>
        </div>
      )}

      {/* Active Call Overlay */}
      {activeCall && <CallOverlay />}

      {/* Story Viewer Modal */}
      {activeStory && <StatusViewerModal />}

      {/* New Chat Modal */}
      <NewChatModal />

      {/* Admin Theme & Layout Studio Modal */}
      <AdminThemeStudioModal />

      {/* Screen Navigation */}
      {activeChat ? (
        <ChatScreen />
      ) : (
        <div className="flex flex-col h-full overflow-hidden z-10">
          {/* Active Tab Screen */}
          <div className="flex-1 overflow-hidden relative">
            {activeTab === 'chats' && <ChatsTab />}
            {activeTab === 'updates' && <UpdatesTab />}
            {activeTab === 'communities' && <CommunitiesTab />}
            {activeTab === 'calls' && <CallsTab />}
            {activeTab === 'profile' && <ProfileSettingsTab />}
          </div>

          {/* Bottom Navigation Bar */}
          <nav className={`px-2 py-2 flex items-center justify-around border-t z-20 backdrop-blur-xl transition-all ${
            theme?.id === 'solo_leveling'
              ? 'bg-[#070512]/95 border-purple-950/60 text-slate-400'
              : theme?.id === 'naruto'
              ? 'bg-[#0c0502]/95 border-orange-950/60 text-slate-400'
              : theme?.id === 'demon_slayer'
              ? 'bg-[#0e0403]/95 border-red-950/60 text-slate-400'
              : (theme?.headerBg || (isDarkMode ? 'bg-[#111b21]/95 border-gray-800' : 'bg-white/95 border-gray-200 shadow-sm'))
          }`}>
            {/* Chats Tab */}
            <button
              onClick={() => setActiveTab('chats')}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                activeTab === 'chats'
                  ? 'font-bold'
                  : theme?.id === 'solo_leveling' || theme?.id === 'naruto' || theme?.id === 'demon_slayer'
                  ? 'text-slate-400 hover:text-slate-200'
                  : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
              style={{
                color: activeTab === 'chats'
                  ? (theme?.id === 'solo_leveling'
                    ? '#38bdf8'
                    : theme?.id === 'naruto'
                    ? '#f97316'
                    : theme?.id === 'demon_slayer'
                    ? '#ef4444'
                    : accentColor)
                  : undefined
              }}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  activeTab === 'chats' && theme?.id === 'solo_leveling'
                    ? 'px-2.5 py-1 rounded-xl bg-cyan-950/40 border border-cyan-400/40 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                    : activeTab === 'chats' && theme?.id === 'naruto'
                    ? 'px-2.5 py-1 rounded-xl bg-orange-950/40 border border-orange-400/40 shadow-[0_0_12px_rgba(249,115,22,0.4)]'
                    : activeTab === 'chats' && theme?.id === 'demon_slayer'
                    ? 'px-2.5 py-1 rounded-xl bg-red-950/40 border border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                    : 'p-1 rounded-full'
                }`}
                style={{
                  backgroundColor: activeTab === 'chats' && theme?.id !== 'solo_leveling' && theme?.id !== 'naruto' && theme?.id !== 'demon_slayer'
                    ? `${accentColor}25`
                    : undefined
                }}
              >
                <MessageSquare className={`w-5 h-5 ${
                  activeTab === 'chats' && theme?.id === 'solo_leveling'
                    ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                    : activeTab === 'chats' && theme?.id === 'naruto'
                    ? 'text-orange-400 drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]'
                    : activeTab === 'chats' && theme?.id === 'demon_slayer'
                    ? 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                    : (activeTab === 'chats' ? '' : 'text-slate-400')
                }`} />
              </div>
              <span className={`text-[11px] mt-0.5 ${
                activeTab === 'chats' && theme?.id === 'solo_leveling'
                  ? 'text-cyan-400 font-bold'
                  : activeTab === 'chats' && theme?.id === 'naruto'
                  ? 'text-orange-400 font-bold'
                  : activeTab === 'chats' && theme?.id === 'demon_slayer'
                  ? 'text-red-400 font-bold'
                  : ''
              }`}>Chats</span>
            </button>

            {/* Updates Tab */}
            <button
              onClick={() => setActiveTab('updates')}
              style={{ color: activeTab === 'updates' ? accentColor : undefined }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                activeTab === 'updates'
                  ? 'font-bold'
                  : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <div
                className="p-1 rounded-full transition-colors"
                style={{ backgroundColor: activeTab === 'updates' ? `${accentColor}25` : undefined }}
              >
                <Disc className="w-5 h-5" />
              </div>
              <span className="text-[11px] mt-0.5">Updates</span>
            </button>

            {/* Communities Tab */}
            <button
              onClick={() => setActiveTab('communities')}
              style={{ color: activeTab === 'communities' ? accentColor : undefined }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                activeTab === 'communities'
                  ? 'font-bold'
                  : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <div
                className="p-1 rounded-full transition-colors"
                style={{ backgroundColor: activeTab === 'communities' ? `${accentColor}25` : undefined }}
              >
                <Users className="w-5 h-5" />
              </div>
              <span className="text-[11px] mt-0.5">Communities</span>
            </button>

            {/* Calls Tab */}
            <button
              onClick={() => setActiveTab('calls')}
              style={{ color: activeTab === 'calls' ? accentColor : undefined }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                activeTab === 'calls'
                  ? 'font-bold'
                  : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <div
                className="p-1 rounded-full transition-colors"
                style={{ backgroundColor: activeTab === 'calls' ? `${accentColor}25` : undefined }}
              >
                <Phone className="w-5 h-5" />
              </div>
              <span className="text-[11px] mt-0.5">Calls</span>
            </button>

            {/* Settings Tab */}
            <button
              onClick={() => setActiveTab('profile')}
              style={{ color: activeTab === 'profile' ? accentColor : undefined }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                activeTab === 'profile'
                  ? 'font-bold'
                  : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <div
                className="p-1 rounded-full transition-colors"
                style={{ backgroundColor: activeTab === 'profile' ? `${accentColor}25` : undefined }}
              >
                <Settings className="w-5 h-5" />
              </div>
              <span className="text-[11px] mt-0.5">Settings</span>
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const { isDarkMode } = useChat();

  return (
    <div className={`w-screen h-screen flex items-center justify-center overflow-hidden transition-colors ${
      isDarkMode ? 'bg-[#0b141a]' : 'bg-[#e9edef]'
    }`}>
      <MainApp />
    </div>
  );
}
