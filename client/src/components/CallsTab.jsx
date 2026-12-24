import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import {
  Phone,
  Video,
  Link2,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  MoreVertical,
  X,
  Copy,
  Check,
  Share2,
  PhoneCall,
  UserPlus,
  Users
} from 'lucide-react';

export default function CallsTab() {
  const {
    callsList,
    startCall,
    chats,
    isDarkMode,
    clearCallLogs,
    setActiveTab,
    activeDashboard
  } = useChat();

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCallLinkModal, setShowCallLinkModal] = useState(false);
  const [showNewCallModal, setShowNewCallModal] = useState(false);
  const [showCallsMenu, setShowCallsMenu] = useState(false);
  const [callLinkType, setCallLinkType] = useState('video'); // 'video' | 'audio'
  const [callLinkId] = useState(() => Math.random().toString(36).substring(2, 8));
  const [isCopied, setIsCopied] = useState(false);

  // Dialer tab in New Call modal
  const [callModalTab, setCallModalTab] = useState('contacts'); // 'contacts' | 'dialer'
  const [dialerNumber, setDialerNumber] = useState('');

  const callUrl = `https://sutraa.app/call/meet-${callLinkId}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(callUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleShareLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join my SUTRAA call',
        text: `Join my SUTRAA ${callLinkType === 'video' ? 'video' : 'voice'} call here:`,
        url: callUrl
      }).catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  const handleJoinCallLink = () => {
    setShowCallLinkModal(false);
    startCall('SUTRAA Meeting Room', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80', callLinkType);
  };

  const filteredCalls = callsList.filter((call) => {
    if (!searchQuery.trim()) return true;
    return call.contact_name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleDialerCall = (type = 'audio') => {
    if (!dialerNumber.trim()) return;
    setShowNewCallModal(false);
    startCall(dialerNumber.trim(), null, type);
    setDialerNumber('');
  };

  return (
    <div className={`flex flex-col h-full overflow-y-auto relative ${
      activeDashboard?.designId !== 'normal'
        ? 'bg-transparent text-inherit'
        : (isDarkMode ? 'bg-[#111b21] text-white' : 'bg-white text-gray-900')
    }`}>
      {/* Header */}
      <div className={`px-4 pt-3 pb-2 flex items-center justify-between border-b ${
        activeDashboard?.designId !== 'normal'
          ? (isDarkMode ? 'bg-[#111b21]/80 backdrop-blur-md border-white/10' : 'bg-white/80 backdrop-blur-md border-black/5')
          : (isDarkMode ? 'border-gray-800' : 'border-gray-100')
      }`}>
        {!showSearch ? (
          <>
            <h2 className="text-xl font-bold tracking-tight">Calls</h2>
            <div className="flex items-center space-x-3 text-gray-500">
              <button
                onClick={() => setShowSearch(true)}
                className="p-1.5 rounded-full hover:bg-black/5"
              >
                <Search className="w-5 h-5" />
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowCallsMenu(!showCallsMenu)}
                  className="p-1.5 rounded-full hover:bg-black/5"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {showCallsMenu && (
                  <div
                    className={`absolute right-0 mt-2 w-44 rounded-xl shadow-2xl py-1.5 z-50 border ${
                      isDarkMode
                        ? 'bg-[#233138] border-gray-700 text-gray-200'
                        : 'bg-white border-gray-100 text-gray-800'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setShowCallsMenu(false);
                        clearCallLogs();
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium text-red-500"
                    >
                      Clear call log
                    </button>
                    <button
                      onClick={() => {
                        setShowCallsMenu(false);
                        setActiveTab('profile');
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold text-[#00a884]"
                    >
                      Settings
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center w-full space-x-2 py-1">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search call logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className={`w-full bg-transparent outline-none text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
            />
            <button
              onClick={() => { setShowSearch(false); setSearchQuery(''); }}
              className="p-1 text-gray-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <div className="p-4 space-y-5">
        {/* Create Call Link Button */}
        <div
          onClick={() => setShowCallLinkModal(true)}
          className="flex items-center space-x-3.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-2 rounded-xl transition-colors"
        >
          <div className="w-12 h-12 rounded-full bg-[#00a884] text-white flex items-center justify-center shadow-md shrink-0">
            <Link2 className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm">Create call link</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">Share a link for your SUTRAA call</p>
          </div>
        </div>

        {/* WhatsApp Favorites Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-[11px]">
              Favorites
            </h3>
            <button
              onClick={() => setShowNewCallModal(true)}
              className="text-xs font-semibold text-[#00a884] dark:text-[#25d366] hover:underline"
            >
              + Add to Favorites
            </button>
          </div>

          <div className="flex items-center space-x-3 overflow-x-auto no-scrollbar py-1">
            {[
              {
                name: 'Priya Sharma',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'
              },
              {
                name: 'Aman Kumar',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
              },
              {
                name: 'Rahul Mehta',
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
              }
            ].map((fav, i) => (
              <div
                key={i}
                className="flex items-center space-x-2.5 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 shrink-0"
              >
                <img
                  src={fav.avatar}
                  alt={fav.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="text-xs font-semibold">{fav.name.split(' ')[0]}</span>
                <div className="flex items-center space-x-1 pl-1 text-[#00a884]">
                  <button
                    onClick={() => startCall(fav.name, fav.avatar, 'audio')}
                    className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full"
                    title="Audio call"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => startCall(fav.name, fav.avatar, 'video')}
                    className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full"
                    title="Video call"
                  >
                    <Video className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Calls Section */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider text-[11px]">
            Recent
          </h3>

          <div className="space-y-2">
            {filteredCalls.length === 0 ? (
              <div className="text-center py-12 px-4 text-gray-400">
                <div className="w-14 h-14 rounded-full bg-[#00a884]/10 text-[#00a884] flex items-center justify-center mx-auto mb-3">
                  <PhoneCall className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">No recent calls</h4>
                <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto mb-3">
                  To start calling contacts who have SUTRAA, tap the green button below or create a call link.
                </p>
                <button
                  onClick={() => setShowNewCallModal(true)}
                  className="px-4 py-2 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-full text-xs font-bold shadow"
                >
                  Start a Call
                </button>
              </div>
            ) : (
              filteredCalls.map((call) => {
                const isMissed = call.direction === 'missed';
                const isVideo = call.call_type === 'video';

                return (
                  <div
                    key={call.id}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <div
                      onClick={() => startCall(call.contact_name, call.contact_avatar, call.call_type)}
                      className="flex items-center space-x-3.5 flex-1 min-w-0"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 shrink-0">
                        <img
                          src={call.contact_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'}
                          alt={call.contact_name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className={`font-semibold text-sm truncate ${isMissed ? 'text-red-500' : ''}`}>
                          {call.contact_name}
                        </h4>
                        <div className="flex items-center space-x-1.5 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {call.direction === 'incoming' || call.direction === 'missed' ? (
                            <ArrowDownLeft className={`w-3.5 h-3.5 ${isMissed ? 'text-red-500' : 'text-[#25d366]'}`} />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#25d366]" />
                          )}
                          <span>{call.timestamp_str || 'Today, 8:47 AM'}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => startCall(call.contact_name, call.contact_avatar, call.call_type)}
                      className="p-2.5 text-[#00a884] hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors ml-2"
                      title={isVideo ? 'Video Call' : 'Voice Call'}
                    >
                      {isVideo ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Floating Action Button: New Call / Dialer */}
      <button
        onClick={() => setShowNewCallModal(true)}
        className="absolute bottom-20 right-5 w-14 h-14 active:scale-95 text-white rounded-full flex items-center justify-center transition-all hover:scale-105 z-20 shadow-2xl"
        style={{
          background: activeDashboard?.designId !== 'normal'
            ? `linear-gradient(135deg, ${activeDashboard.accentColor}, ${activeDashboard.secondaryColor || activeDashboard.accentColor})`
            : '#25d366',
          boxShadow: activeDashboard?.designId !== 'normal'
            ? `0 10px 25px -4px ${activeDashboard.accentColor}90`
            : '0 10px 20px -5px rgba(37, 211, 102, 0.5)'
        }}
        title="Start a new call"
      >
        <PhoneCall className="w-6 h-6" />
      </button>

      {/* MODAL 1: CREATE CALL LINK */}
      {showCallLinkModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Link2 className="w-5 h-5 text-[#00a884]" />
                <h3 className="text-base font-bold">Create Call Link</h3>
              </div>
              <button onClick={() => setShowCallLinkModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-400 my-3 leading-relaxed">
              Anyone with SUTRAA can use this link to join this call. Only share it with people you trust.
            </p>

            {/* Generated Link Box */}
            <div className="p-3 rounded-xl bg-black/5 dark:bg-[#111b21] border border-gray-200 dark:border-gray-700 mb-4 flex items-center justify-between">
              <div className="truncate mr-2">
                <span className="text-[11px] text-gray-400 block">Meeting URL</span>
                <span className="text-xs font-semibold text-[#00a884] truncate">{callUrl}</span>
              </div>
              <button
                onClick={handleCopyLink}
                className="p-2 rounded-lg bg-[#00a884]/15 text-[#00a884] hover:bg-[#00a884]/25 shrink-0"
                title="Copy Link"
              >
                {isCopied ? <Check className="w-4 h-4 text-[#25d366]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Call Type Selector */}
            <div className="mb-4">
              <span className="text-xs font-semibold block mb-2 text-gray-400">Call Type</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setCallLinkType('video')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center space-x-1.5 transition-colors ${
                    callLinkType === 'video'
                      ? 'border-[#00a884] bg-[#00a884]/15 text-[#00a884]'
                      : 'border-gray-300 dark:border-gray-700 text-gray-400'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span>Video Call</span>
                </button>
                <button
                  onClick={() => setCallLinkType('audio')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center space-x-1.5 transition-colors ${
                    callLinkType === 'audio'
                      ? 'border-[#00a884] bg-[#00a884]/15 text-[#00a884]'
                      : 'border-gray-300 dark:border-gray-700 text-gray-400'
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  <span>Voice Call</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={handleShareLink}
                className="w-full py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Link</span>
              </button>

              <button
                onClick={handleJoinCallLink}
                className="w-full py-2.5 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow transition-colors"
              >
                <span>Join / Start Call Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: NEW CALL / CONTACT SELECTOR & DIALER */}
      {showNewCallModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700 shrink-0">
              <h3 className="text-base font-bold">New Call</h3>
              <button onClick={() => setShowNewCallModal(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs: Select Contact vs Keypad Dialer */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 mt-2 shrink-0">
              <button
                onClick={() => setCallModalTab('contacts')}
                className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center ${
                  callModalTab === 'contacts' ? 'border-[#00a884] text-[#00a884]' : 'border-transparent text-gray-400'
                }`}
              >
                Contacts
              </button>
              <button
                onClick={() => setCallModalTab('dialer')}
                className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center ${
                  callModalTab === 'dialer' ? 'border-[#00a884] text-[#00a884]' : 'border-transparent text-gray-400'
                }`}
              >
                Keypad Dialer
              </button>
            </div>

            {/* Content: Contacts List */}
            {callModalTab === 'contacts' && (
              <div className="flex-1 overflow-y-auto py-3 space-y-2">
                {chats.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 shrink-0">
                        <img src={c.avatar} alt={c.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="font-semibold text-xs truncate">{c.name}</span>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => {
                          setShowNewCallModal(false);
                          startCall(c.name, c.avatar, 'audio');
                        }}
                        className="p-2 text-[#00a884] hover:bg-[#00a884]/15 rounded-full"
                        title="Voice Call"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setShowNewCallModal(false);
                          startCall(c.name, c.avatar, 'video');
                        }}
                        className="p-2 text-[#00a884] hover:bg-[#00a884]/15 rounded-full"
                        title="Video Call"
                      >
                        <Video className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Content: Keypad Dialer */}
            {callModalTab === 'dialer' && (
              <div className="py-4 space-y-4">
                <input
                  type="tel"
                  value={dialerNumber}
                  onChange={(e) => setDialerNumber(e.target.value)}
                  placeholder="Enter phone number..."
                  className={`w-full p-3 rounded-xl border text-center text-lg font-bold tracking-wider outline-none ${
                    isDarkMode ? 'bg-[#111b21] border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                  }`}
                  autoFocus
                />

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => handleDialerCall('audio')}
                    disabled={!dialerNumber.trim()}
                    className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 shadow ${
                      dialerNumber.trim()
                        ? 'bg-[#00a884] hover:bg-[#008f6f] text-white active:scale-95'
                        : 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Phone className="w-4 h-4" />
                    <span>Voice Call</span>
                  </button>

                  <button
                    onClick={() => handleDialerCall('video')}
                    disabled={!dialerNumber.trim()}
                    className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 shadow ${
                      dialerNumber.trim()
                        ? 'bg-[#00a884] hover:bg-[#008f6f] text-white active:scale-95'
                        : 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Video Call</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-gray-200 dark:border-gray-800 shrink-0">
              <button
                onClick={() => setShowNewCallModal(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
