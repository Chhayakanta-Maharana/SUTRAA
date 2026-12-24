import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import {
  Users,
  Plus,
  Megaphone,
  ChevronRight,
  Info,
  Share2,
  X,
  Check,
  ShieldAlert,
  Crown,
  UserPlus,
  MessageSquare,
  Search,
  Sparkles,
  Layers,
  Award,
  ShieldCheck
} from 'lucide-react';

const AVATAR_PRESETS = [
  { label: 'Code', symbol: '</>', bg: 'bg-indigo-600' },
  { label: 'Rocket', symbol: '🚀', bg: 'bg-rose-600' },
  { label: 'Brain', symbol: '🧠', bg: 'bg-purple-600' },
  { label: 'Lightning', symbol: '⚡', bg: 'bg-amber-600' },
  { label: 'Globe', symbol: '🌐', bg: 'bg-blue-600' },
  { label: 'School', symbol: '🎓', bg: 'bg-emerald-600' }
];

export default function CommunitiesTab() {
  const {
    isDarkMode,
    communities,
    openCommunityGroup,
    createCommunity,
    addCommunityGroup,
    deleteCommunity,
    currentUser,
    activeDashboard
  } = useChat();

  // Modals state
  const [showNewCommModal, setShowNewCommModal] = useState(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedComm, setSelectedComm] = useState(null);

  // Form states
  const [commName, setCommName] = useState('');
  const [commDesc, setCommDesc] = useState('');
  const [commAvatar, setCommAvatar] = useState(AVATAR_PRESETS[0].symbol);
  const [initialGroupName, setInitialGroupName] = useState('General Discussion');

  const [newGroupName, setNewGroupName] = useState('');
  const [toastMessage, setToastMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    if (!commName.trim()) return;

    await createCommunity({
      name: commName.trim(),
      description: commDesc.trim(),
      avatar: commAvatar,
      initialGroupName: initialGroupName.trim() || 'General Discussion'
    });

    triggerToast(`Community "${commName}" created successfully!`);
    setCommName('');
    setCommDesc('');
    setCommAvatar(AVATAR_PRESETS[0].symbol);
    setInitialGroupName('General Discussion');
    setShowNewCommModal(false);
  };

  const handleAddGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || !selectedComm) return;

    await addCommunityGroup(selectedComm.id, {
      name: newGroupName.trim(),
      avatar: selectedComm.avatar
    });

    triggerToast(`Added "${newGroupName}" to ${selectedComm.name}!`);
    setNewGroupName('');
    setShowAddGroupModal(false);
  };

  const handleShareLink = (comm) => {
    const link = `https://sutraa.chat/c/${encodeURIComponent(comm.name.toLowerCase().replace(/\s+/g, '-'))}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link);
    }
    if (navigator.share) {
      navigator.share({
        title: `Join ${comm.name} on SUTRAA`,
        text: `Connect with members in ${comm.name} on SUTRAA!`,
        url: link
      }).catch(() => {});
    }
    triggerToast('Community invite link copied to clipboard!');
  };

  const filteredCommunities = (communities || []).filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className={`flex flex-col h-full overflow-y-auto ${
      activeDashboard?.designId !== 'normal'
        ? 'bg-transparent text-inherit'
        : (isDarkMode ? 'bg-[#111b21] text-white' : 'bg-white text-gray-900')
    }`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 bg-[#00a884] text-white px-4 py-2 rounded-full shadow-lg text-xs font-semibold flex items-center space-x-1.5 animate-bounce">
          <Check className="w-3.5 h-3.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className={`px-4 pt-4 pb-3 flex items-center justify-between border-b ${
        activeDashboard?.designId !== 'normal'
          ? (isDarkMode ? 'bg-[#111b21]/80 backdrop-blur-md border-white/10' : 'bg-white/80 backdrop-blur-md border-black/5')
          : (isDarkMode ? 'border-gray-800' : 'border-gray-100')
      }`}>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Communities</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Bring related groups together & broadcast updates</p>
        </div>
        <button
          onClick={() => setShowNewCommModal(true)}
          className="p-2 rounded-full bg-[#00a884]/10 text-[#00a884] hover:bg-[#00a884]/20 transition-colors"
          title="Create New Community"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* New Community Action Tile */}
        <div
          onClick={() => setShowNewCommModal(true)}
          className="flex items-center space-x-3.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-2 rounded-2xl transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-800"
        >
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-[#202c33] flex items-center justify-center text-gray-600 dark:text-gray-300 shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#00a884] text-white rounded-full flex items-center justify-center border-2 border-white dark:border-[#111b21] shadow-sm">
              <Plus className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">New Community</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">Organize related groups & send announcements</p>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </div>

        <div className={`border-t my-2 ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`} />

        {/* Communities List */}
        {filteredCommunities.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="font-semibold text-sm">No communities yet</h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              Tap "New Community" to start organizing your neighborhood, company, or school groups.
            </p>
          </div>
        ) : (
          filteredCommunities.map((comm) => {
            const groups = comm.groups || [];
            const announcements = groups.filter((g) => g.is_announcement);
            const otherGroups = groups.filter((g) => !g.is_announcement);

            return (
              <div
                key={comm.id}
                className={`rounded-2xl p-4 border space-y-3 shadow-sm transition-all hover:shadow-md ${
                  isDarkMode ? 'bg-[#202c33] border-gray-800' : 'bg-white border-gray-200'
                }`}
              >
                {/* Community Header Row */}
                <div className="flex items-center justify-between">
                  <div
                    onClick={() => {
                      setSelectedComm(comm);
                      setShowInfoModal(true);
                    }}
                    className="flex items-center space-x-3 cursor-pointer group flex-1"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                      {comm.avatar && comm.avatar.startsWith('http') ? (
                        <img src={comm.avatar} alt={comm.name} className="w-full h-full object-cover" />
                      ) : (
                        comm.avatar || '</>'
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-base group-hover:text-[#00a884] transition-colors flex items-center space-x-1.5">
                        <span>{comm.name}</span>
                        <Crown className="w-3.5 h-3.5 text-amber-500 inline" />
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Community • {comm.member_count || 142} members
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleShareLink(comm)}
                      className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-400 hover:text-[#00a884] transition-colors"
                      title="Share Invite Link"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedComm(comm);
                        setShowInfoModal(true);
                      }}
                      className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-400 hover:text-[#00a884] transition-colors"
                      title="Community Info"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Subgroups List */}
                <div className="space-y-1 pt-1">
                  {/* Announcement Channel(s) */}
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      onClick={() => openCommunityGroup(comm, ann)}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#00a884]/20 text-[#00a884] flex items-center justify-center shrink-0">
                          <Megaphone className="w-4 h-4" />
                        </div>
                        <div className="truncate flex-1">
                          <h5 className="text-xs font-semibold">{ann.name || 'Announcements'}</h5>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                            {ann.last_message?.text || 'Hackathon details shared...'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
                    </div>
                  ))}

                  {/* Regular Sub-Groups */}
                  {otherGroups.map((grp) => (
                    <div
                      key={grp.id}
                      onClick={() => openCommunityGroup(comm, grp)}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
                          <Users className="w-4 h-4" />
                        </div>
                        <div className="truncate flex-1">
                          <h5 className="text-xs font-semibold">{grp.name}</h5>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                            {grp.last_message?.text || 'New AI model is crazy!'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
                    </div>
                  ))}
                </div>

                {/* Card Action Footer */}
                <div className={`pt-2 border-t flex items-center justify-between text-xs ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                  <button
                    onClick={() => {
                      setSelectedComm(comm);
                      setShowAddGroupModal(true);
                    }}
                    className="flex items-center space-x-1.5 text-[#00a884] font-semibold hover:underline py-1 px-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Group</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedComm(comm);
                      setShowInfoModal(true);
                    }}
                    className="text-gray-500 dark:text-gray-400 hover:text-[#00a884] py-1 px-1 transition-colors"
                  >
                    View community info
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ======================================================== */}
      {/* 1. Modal: Create New Community                           */}
      {/* ======================================================== */}
      {showNewCommModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-[#00a884]/20 text-[#00a884] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold">New Community</h3>
              </div>
              <button
                onClick={() => setShowNewCommModal(false)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Bring your members together in topic-based groups, and easily send admin announcements to everyone.
            </p>

            <form onSubmit={handleCreateCommunity} className="space-y-3.5">
              {/* Avatar Selector */}
              <div>
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  Choose Community Icon
                </label>
                <div className="flex items-center space-x-2">
                  {AVATAR_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setCommAvatar(p.symbol)}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm transition-transform ${
                        commAvatar === p.symbol ? `${p.bg} text-white scale-110 ring-2 ring-[#00a884]` : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {p.symbol}
                    </button>
                  ))}
                </div>
              </div>

              {/* Community Name */}
              <div>
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Community Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CodeBreakers Club, AI Society"
                  value={commName}
                  onChange={(e) => setCommName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 text-white focus:border-[#00a884]'
                      : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-[#00a884]'
                  }`}
                />
              </div>

              {/* Community Description */}
              <div>
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  placeholder="What is this community about?"
                  value={commDesc}
                  onChange={(e) => setCommDesc(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition-colors resize-none ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 text-white focus:border-[#00a884]'
                      : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-[#00a884]'
                  }`}
                />
              </div>

              {/* Initial Subgroup Name */}
              <div>
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Initial Sub-Group Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. General Discussion, Hackathons"
                  value={initialGroupName}
                  onChange={(e) => setInitialGroupName(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 text-white focus:border-[#00a884]'
                      : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-[#00a884]'
                  }`}
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  📢 Official "Announcements" group is automatically created.
                </span>
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewCommModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#00a884] hover:bg-[#009071] text-white text-xs font-semibold shadow-md transition-colors"
                >
                  Create Community
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. Modal: Add Subgroup to Community                      */}
      {/* ======================================================== */}
      {showAddGroupModal && selectedComm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4 border ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold">Add Group</h3>
              </div>
              <button
                onClick={() => setShowAddGroupModal(false)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Add a new topic-based group to <strong>{selectedComm.name}</strong>. Members of this community will be able to see and join it.
            </p>

            <form onSubmit={handleAddGroup} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Group Subject / Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hackathon 2026, Backend Engineers"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                    isDarkMode
                      ? 'bg-[#111b21] border-gray-700 text-white focus:border-[#00a884]'
                      : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-[#00a884]'
                  }`}
                />
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddGroupModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#00a884] hover:bg-[#009071] text-white text-xs font-semibold shadow-md transition-colors"
                >
                  Add Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. Modal: Community Info & Members                       */}
      {/* ======================================================== */}
      {showInfoModal && selectedComm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-[#202c33] border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}>
            {/* Top Bar */}
            <div className="flex items-center justify-between pb-2 border-b dark:border-gray-800">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Community Info</span>
              <button
                onClick={() => setShowInfoModal(false)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Header */}
            <div className="flex flex-col items-center text-center space-y-2 pt-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                {selectedComm.avatar && selectedComm.avatar.startsWith('http') ? (
                  <img src={selectedComm.avatar} alt={selectedComm.name} className="w-full h-full object-cover rounded-2xl" />
                ) : (
                  selectedComm.avatar || '</>'
                )}
              </div>
              <h3 className="text-lg font-bold">{selectedComm.name}</h3>
              <span className="text-xs text-[#00a884] font-semibold bg-[#00a884]/10 px-2.5 py-0.5 rounded-full">
                {selectedComm.member_count || 142} Members • Active
              </span>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed px-2">
                {selectedComm.description || 'Official community for announcements, groups, and member collaborations.'}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => handleShareLink(selectedComm)}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-[#00a884]/10 hover:bg-[#00a884]/20 text-[#00a884] font-semibold text-xs transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Invite Link</span>
              </button>
              <button
                onClick={() => {
                  setShowInfoModal(false);
                  setShowAddGroupModal(true);
                }}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 font-semibold text-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Group</span>
              </button>
            </div>

            {/* Subgroups in this Community */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Groups in this Community ({selectedComm.groups?.length || 0})
                </h4>
              </div>

              <div className="space-y-1.5">
                {(selectedComm.groups || []).map((grp) => (
                  <div
                    key={grp.id}
                    onClick={() => {
                      setShowInfoModal(false);
                      openCommunityGroup(selectedComm, grp);
                    }}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-gray-800 transition-colors"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        grp.is_announcement ? 'bg-[#00a884]/20 text-[#00a884]' : 'bg-blue-500/20 text-blue-500'
                      }`}>
                        {grp.is_announcement ? <Megaphone className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold">{grp.name}</h5>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                          {grp.is_announcement ? 'Broadcast updates to all members' : 'Public group for community discussions'}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
              </div>
            </div>

            {/* Members & Hierarchy Section */}
            <div className="space-y-2 pt-2 border-t dark:border-gray-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Community Hierarchy & Roles</h4>
                <span className="text-[10px] text-gray-400">Creator & Admins</span>
              </div>
              <div className="space-y-2.5">
                {/* 1. Community Creator */}
                <div className="flex items-center justify-between text-xs p-1.5 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center space-x-2">
                    <img
                      src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                      alt="You"
                      className="w-8 h-8 rounded-full object-cover border border-amber-500/30"
                    />
                    <div>
                      <span className="font-bold flex items-center space-x-1">
                        <span>{currentUser?.name || 'You'}</span>
                        <span className="text-[10px] text-gray-400 font-normal">· You</span>
                      </span>
                      <p className="text-[10px] text-gray-400">Handles announcements & appoints admins</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-amber-500 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <Crown className="w-3 h-3 text-amber-500" />
                    <span>Creator</span>
                  </span>
                </div>

                {/* 2. Group Admin */}
                <div className="flex items-center justify-between text-xs p-1.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80"
                      alt="Priya"
                      className="w-8 h-8 rounded-full object-cover border border-emerald-500/30"
                    />
                    <div>
                      <span className="font-semibold">Priya Sharma</span>
                      <p className="text-[10px] text-gray-400">Can manage group & assign co-admins</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#00a884] dark:text-[#25d366] bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Admin</span>
                  </span>
                </div>

                {/* 3. Co-Admin (Deputy Admin) */}
                <div className="flex items-center justify-between text-xs p-1.5 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"
                      alt="Aman"
                      className="w-8 h-8 rounded-full object-cover border border-blue-500/30"
                    />
                    <div>
                      <span className="font-semibold">Aman Kumar</span>
                      <p className="text-[10px] text-blue-400">Acts when Admin is absent or inactive</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-blue-500 bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <Award className="w-3 h-3 text-blue-500" />
                    <span>Co-Admin</span>
                  </span>
                </div>

                {/* 4. Regular Members */}
                <div className="flex items-center justify-between text-xs px-2 py-1">
                  <div className="flex items-center space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80"
                      alt="Rahul"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span className="font-medium">Rahul Mehta</span>
                  </div>
                  <span className="text-[10px] text-gray-400">Member</span>
                </div>

                <div className="flex items-center justify-between text-xs px-2 py-1">
                  <div className="flex items-center space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80"
                      alt="Sneha"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span className="font-medium">Sneha Das</span>
                  </div>
                  <span className="text-[10px] text-gray-400">Member</span>
                </div>

                <div className="text-center pt-1">
                  <span className="text-[11px] text-gray-500 italic">+ 137 other community members</span>
                </div>
              </div>
            </div>

            {/* Leave Community */}
            <div className="pt-2 border-t dark:border-gray-800">
              <button
                onClick={() => {
                  if (window.confirm(`Are you sure you want to leave or delete "${selectedComm.name}"?`)) {
                    deleteCommunity(selectedComm.id);
                    setShowInfoModal(false);
                    triggerToast(`Left ${selectedComm.name}`);
                  }
                }}
                className="w-full py-2.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Exit Community</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}