import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import {
  ArrowLeft,
  Phone,
  Video,
  Search,
  Share2,
  MoreVertical,
  Bell,
  Volume2,
  VolumeX,
  Lock,
  Image as ImageIcon,
  FileText,
  UserPlus,
  Users,
  LogOut,
  Trash2,
  X,
  Check,
  Crown,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Settings,
  Edit2,
  Camera,
  UserCheck,
  UserX,
  CheckCircle,
  AlertTriangle,
  Award
} from 'lucide-react';

// SUTRAA Directory Contacts (Popular contacts readily available in address book)
const DIRECTORY_CONTACTS = [
  {
    id: 'c_priya',
    name: 'Priya Sharma (Test Contact)',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    status: 'Hey there! I am using SUTRAA.',
    is_online: true
  },
  {
    id: 'c_aman',
    name: 'Aman Verma',
    phone: '+91 98112 34567',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    status: 'Available',
    is_online: true
  },
  {
    id: 'c_sneha',
    name: 'Sneha Patel',
    phone: '+91 98223 45678',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    status: 'Busy at work 💻',
    is_online: false
  },
  {
    id: 'c_rahul',
    name: 'Rahul Sharma',
    phone: '+91 98334 56789',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    status: 'Coding is life 🚀',
    is_online: true
  },
  {
    id: 'c_vikram',
    name: 'Vikram Singh',
    phone: '+91 98445 67890',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    status: 'At the gym 🏋️‍♂️',
    is_online: false
  },
  {
    id: 'c_ananya',
    name: 'Ananya Roy',
    phone: '+91 98556 78901',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    status: 'Living in the moment ✨',
    is_online: true
  }
];

export default function ChatProfileModal({ isOpen, onClose }) {
  const {
    activeChat,
    setActiveChat,
    chats,
    isDarkMode,
    startCall,
    deleteChat,
    exitCommunity,
    communities,
    createNewChat,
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
    updateGroupDetails
  } = useChat();

  // Active Group Data from Context / LocalStorage
  const [groupData, setGroupData] = useState(() => {
    return activeChat?.type === 'group' ? getGroupData(activeChat.id) : null;
  });

  // Re-sync when activeChat changes
  useEffect(() => {
    if (activeChat?.type === 'group') {
      const data = getGroupData(activeChat.id);
      setGroupData(data);
    }
  }, [activeChat, isOpen]);

  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [fullAvatarOpen, setFullAvatarOpen] = useState(false);

  // Group Details Editing
  const [isEditingGroupName, setIsEditingGroupName] = useState(false);
  const [groupNameInput, setGroupNameInput] = useState(activeChat?.name || '');
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionInput, setDescriptionInput] = useState(activeChat?.description || '');
  const groupLogoInputRef = useRef(null);

  // Modals
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedContactsToAdd, setSelectedContactsToAdd] = useState([]);
  const [addContactSearch, setAddContactSearch] = useState('');

  // Exit & Creator Transfer Modals
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showCreatorTransferModal, setShowCreatorTransferModal] = useState(false);
  const [transferTargetMemberId, setTransferTargetMemberId] = useState('');

  // Quick Role Testing Switcher (Creator 👑, Admin 🛡️, Member)
  const [testUserRoleOverride, setTestUserRoleOverride] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!isOpen || !activeChat) return null;

  const isCommunityChat = Boolean(
    activeChat.is_announcement ||
    activeChat.community_name ||
    activeChat.id?.startsWith('comm_') ||
    activeChat.id?.startsWith('c_ann_')
  );

  const isGroupChat = activeChat.type === 'group';
  const isDirectContact = activeChat.type === 'direct';

  const participants = groupData?.participants || [];
  const permissions = groupData?.permissions || {
    edit_group_info: 'all',
    send_messages: 'all',
    add_members: 'all',
    approve_members: false
  };

  // Determine current user's role in this group
  const actualUserRole = participants.find((p) => p.id === 'p_you')?.role || 'creator';
  const currentRole = testUserRoleOverride || actualUserRole;
  const isCurrentUserCreator = currentRole === 'creator';
  const isCurrentUserAdmin = currentRole === 'admin' || isCurrentUserCreator;
  const isCurrentUserCoAdmin = currentRole === 'co_admin';
  const isPrivilegedUser = isCurrentUserAdmin || isCurrentUserCoAdmin;

  // Check if current user can edit group info (name, logo, description)
  const canEditGroupInfo = isPrivilegedUser || permissions.edit_group_info === 'all';
  // Check if current user can add members
  const canAddMembers = isPrivilegedUser || permissions.add_members === 'all';

  // Live filter members
  const filteredParticipants = participants.filter((p) => {
    if (!searchMemberQuery.trim()) return true;
    const q = searchMemberQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q) ||
      p.bio?.toLowerCase().includes(q)
    );
  });

  // Creator count, admin count, co-admin count, member count
  const creatorCount = participants.filter((p) => p.role === 'creator').length;
  const adminCount = participants.filter((p) => p.role === 'admin').length;
  const coAdminCount = participants.filter((p) => p.role === 'co_admin').length;
  const memberCount = participants.filter((p) => p.role === 'member' || !p.role).length;

  // Handle Logo Upload
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateGroupDetails(activeChat.id, { avatar: reader.result });
        const updated = updateGroupData(activeChat.id, { avatar: reader.result });
        setGroupData(updated);
        showToast('Group logo updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  // Save Group Name
  const handleSaveGroupName = () => {
    if (!groupNameInput.trim()) return;
    updateGroupDetails(activeChat.id, { name: groupNameInput.trim() });
    const updated = updateGroupData(activeChat.id, { name: groupNameInput.trim() });
    setGroupData(updated);
    setIsEditingGroupName(false);
    showToast('Group name updated!');
  };

  // Save Description
  const handleSaveDescription = () => {
    updateGroupDetails(activeChat.id, { description: descriptionInput.trim() });
    const updated = updateGroupData(activeChat.id, { description: descriptionInput.trim() });
    setGroupData(updated);
    setIsEditingDescription(false);
    showToast('Group description updated!');
  };

  // Collect all known contacts (from chats + address book directory)
  const allUserContacts = React.useMemo(() => {
    const list = [];
    const seen = new Set();

    (chats || []).forEach((c) => {
      if (c.type !== 'group' && c.category !== 'groups') {
        const norm = (c.name || '').trim().toLowerCase();
        if (norm && !seen.has(norm)) {
          seen.add(norm);
          list.push({
            id: c.id,
            name: c.name,
            phone: c.phone || '+91 98765 43210',
            avatar: c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=00a884&color=fff&size=128`,
            status: c.status_bio || c.bio || 'Hey there! I am using SUTRAA.',
            is_online: Boolean(c.is_online)
          });
        }
      }
    });

    DIRECTORY_CONTACTS.forEach((dc) => {
      const norm = dc.name.trim().toLowerCase();
      if (!seen.has(norm)) {
        seen.add(norm);
        list.push({
          id: dc.id,
          name: dc.name,
          phone: dc.phone,
          avatar: dc.avatar,
          status: dc.status,
          is_online: dc.is_online
        });
      }
    });

    return list;
  }, [chats]);

  const filteredAddContacts = React.useMemo(() => {
    const q = addContactSearch.trim().toLowerCase();
    if (!q) return allUserContacts;
    return allUserContacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.status && c.status.toLowerCase().includes(q))
    );
  }, [allUserContacts, addContactSearch]);

  const isContactInGroup = (contact) => {
    if (!groupData?.participants) return false;
    const cName = contact.name.trim().toLowerCase();
    return groupData.participants.some(
      (p) =>
        p.id === contact.id ||
        p.name?.trim().toLowerCase() === cName ||
        (contact.phone && p.phone && p.phone.replace(/\s+/g, '') === contact.phone.replace(/\s+/g, ''))
    );
  };

  const toggleContactToAdd = (contact) => {
    if (isContactInGroup(contact)) return;
    setSelectedContactsToAdd((prev) => {
      if (prev.some((c) => c.id === contact.id)) {
        return prev.filter((c) => c.id !== contact.id);
      } else {
        return [...prev, contact];
      }
    });
  };

  const handleAddSelectedContactsSubmit = (e) => {
    if (e) e.preventDefault();
    if (selectedContactsToAdd.length === 0) return;

    let latest = groupData;
    for (const contact of selectedContactsToAdd) {
      latest = addParticipantToGroup(activeChat.id, {
        name: contact.name,
        phone: contact.phone,
        avatar: contact.avatar,
        bio: contact.status || 'Hey there! I am using SUTRAA.',
        role: 'member'
      });
    }

    setGroupData(latest);
    const names = selectedContactsToAdd.map((c) => c.name).join(', ');
    setSelectedContactsToAdd([]);
    setAddContactSearch('');
    setShowAddMemberModal(false);
    showToast(`Added ${names} to the group! 🎉`);
  };

  // Admin / Creator Actions on Participant
  const handlePromoteAdmin = (participantId) => {
    const updated = promoteToAdmin(activeChat.id, participantId);
    setGroupData(updated);
    setSelectedParticipant(null);
    showToast('Promoted to Group Admin 🛡️');
  };

  const handleDemoteAdmin = (participantId) => {
    try {
      const updated = demoteFromAdmin(activeChat.id, participantId);
      setGroupData(updated);
      setSelectedParticipant(null);
      showToast('Dismissed as Admin');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePromoteCoAdmin = (participantId) => {
    try {
      const updated = promoteToCoAdmin(activeChat.id, participantId);
      setGroupData(updated);
      setSelectedParticipant(null);
      showToast('Assigned as Co-Admin 🎖️ (Handles group when Admin is absent)');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDemoteCoAdmin = (participantId) => {
    try {
      const updated = demoteCoAdmin(activeChat.id, participantId);
      setGroupData(updated);
      setSelectedParticipant(null);
      showToast('Dismissed as Co-Admin');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleTransferCreatorOwnership = (participantId) => {
    const updated = transferCreator(activeChat.id, participantId);
    setGroupData(updated);
    setSelectedParticipant(null);
    setShowCreatorTransferModal(false);
    showToast('Creator ownership transferred 👑');
  };

  const handleRemoveParticipant = (participantId) => {
    try {
      const updated = removeParticipantFromGroup(activeChat.id, participantId);
      setGroupData(updated);
      setSelectedParticipant(null);
      showToast('Participant removed from group');
    } catch (err) {
      showToast(err.message);
    }
  };

  // Exit Group logic with Creator safeguard
  const handleInitiateExit = () => {
    if (isGroupChat && isCurrentUserCreator) {
      const otherMembers = participants.filter((p) => p.id !== 'p_you');
      if (otherMembers.length > 0) {
        // Creator MUST assign someone as Creator before leaving!
        setTransferTargetMemberId(otherMembers[0].id);
        setShowCreatorTransferModal(true);
        return;
      }
    }
    setShowExitConfirm(true);
  };

  const handleConfirmExit = async () => {
    setShowExitConfirm(false);
    onClose();

    if (isCommunityChat) {
      const comm = communities.find((c) => c.id === activeChat.id || c.name === activeChat.community_name) || communities[0];
      await exitCommunity(comm?.id || activeChat.id);
      showToast('You have exited the community');
    } else if (isGroupChat) {
      await deleteChat(activeChat.id);
      showToast(`You have exited "${activeChat.name}"`);
    } else {
      await deleteChat(activeChat.id);
      showToast(`Chat with "${activeChat.name}" deleted`);
    }
  };

  const handleCreatorTransferAndExit = async () => {
    if (!transferTargetMemberId) return;
    transferCreator(activeChat.id, transferTargetMemberId);
    setShowCreatorTransferModal(false);
    onClose();
    await deleteChat(activeChat.id);
    showToast('Creator ownership transferred & you exited the group');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex justify-center animate-fadeIn">
      <div
        className={`w-full max-w-lg min-h-screen flex flex-col shadow-2xl transition-colors ${
          isDarkMode ? 'bg-[#0b141a] text-[#e9edef]' : 'bg-[#f0f2f5] text-[#111b21]'
        }`}
      >
        {/* Top Navbar */}
        <div
          className={`sticky top-0 z-30 px-4 py-3 flex items-center justify-between border-b transition-colors ${
            isDarkMode ? 'bg-[#202c33] border-white/5 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}
        >
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className={`p-1.5 -ml-1.5 rounded-full transition-colors ${
                isDarkMode ? 'hover:bg-white/10 text-gray-200' : 'hover:bg-black/5 text-gray-700'
              }`}
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="font-semibold text-base">
              {isCommunityChat
                ? 'Community info'
                : isGroupChat
                ? 'Group info'
                : 'Contact info'}
            </h2>
          </div>

          <div className="flex items-center space-x-1.5">
            {/* Designation Tester Pill for Pair Programming */}
            {isGroupChat && (
              <div className="flex items-center space-x-1 bg-black/10 dark:bg-white/10 px-2 py-0.5 rounded-full text-[10px]">
                <span className="text-gray-400">Role:</span>
                <select
                  value={currentRole}
                  onChange={(e) => {
                    setTestUserRoleOverride(e.target.value);
                    showToast(`Switched view to: ${e.target.value.toUpperCase()}`);
                  }}
                  className="bg-transparent font-bold text-[#00a884] dark:text-[#25d366] outline-none cursor-pointer"
                >
                  <option value="creator" className="bg-[#202c33] text-white">Creator 👑</option>
                  <option value="admin" className="bg-[#202c33] text-white">Admin 🛡️</option>
                  <option value="co_admin" className="bg-[#202c33] text-white">Co-Admin 🎖️</option>
                  <option value="member" className="bg-[#202c33] text-white">Member</option>
                </select>
              </div>
            )}

            <button
              onClick={() => {
                navigator.clipboard?.writeText(`Group: ${activeChat.name}`);
                showToast('Link copied to clipboard!');
              }}
              className={`p-2 rounded-full ${
                isDarkMode ? 'hover:bg-white/10 text-gray-300' : 'hover:bg-black/5 text-gray-600'
              }`}
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 pb-10 space-y-3">
          {/* Hero Profile Banner Card */}
          <div
            className={`p-6 flex flex-col items-center text-center shadow-sm border-b transition-colors ${
              isDarkMode ? 'bg-[#111b21] border-white/5' : 'bg-white border-gray-200'
            }`}
          >
            {/* Avatar with Camera upload trigger */}
            <div className="relative group mb-3.5">
              <div
                className="w-28 h-28 rounded-full overflow-hidden shadow-lg border-2 border-[#00a884]/30 ring-4 ring-black/5 dark:ring-white/5 cursor-pointer"
                onClick={() => setFullAvatarOpen(true)}
              >
                <img
                  src={activeChat.avatar}
                  alt={activeChat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>

              {/* Camera Icon to change group logo if permitted */}
              {isGroupChat && canEditGroupInfo && (
                <>
                  <button
                    onClick={() => groupLogoInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white flex items-center justify-center shadow-lg border-2 border-white dark:border-[#111b21] transition-transform active:scale-95"
                    title="Change group logo"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={groupLogoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </>
              )}

              {activeChat.is_online && !isGroupChat && (
                <span className="absolute bottom-1 right-2 w-5 h-5 bg-[#25d366] rounded-full border-2 border-white dark:border-[#111b21] shadow" />
              )}
            </div>

            {/* Display Name / Editable Group Name */}
            {isEditingGroupName ? (
              <div className="flex items-center space-x-2 mb-2 max-w-xs w-full">
                <input
                  type="text"
                  value={groupNameInput}
                  onChange={(e) => setGroupNameInput(e.target.value)}
                  className={`w-full px-3 py-1.5 text-center font-bold text-base rounded-xl border outline-none ${
                    isDarkMode ? 'bg-[#202c33] border-white/20 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'
                  }`}
                  autoFocus
                />
                <button
                  onClick={handleSaveGroupName}
                  className="p-1.5 bg-[#00a884] text-white rounded-xl shadow"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsEditingGroupName(false)}
                  className="p-1.5 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2 mb-1">
                <h1 className="text-xl font-bold tracking-tight text-inherit">
                  {activeChat.name}
                </h1>
                {isGroupChat && canEditGroupInfo && (
                  <button
                    onClick={() => {
                      setGroupNameInput(activeChat.name);
                      setIsEditingGroupName(true);
                    }}
                    className="p-1 text-gray-400 hover:text-[#00a884]"
                    title="Edit group name"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Subtitle / Hierarchy Summary */}
            {isDirectContact ? (
              <div className="flex flex-col items-center">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                  {activeChat.phone || (activeChat.id === 'c_priya' ? '+91 98765 22222' : '+91 98765 43210')}
                </p>
                <p className="text-xs font-medium text-[#00a884] dark:text-[#25d366] mt-0.5">
                  {activeChat.is_online ? 'online' : 'offline'}
                </p>
              </div>
            ) : isCommunityChat ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Community • Official Announcement Channel
              </p>
            ) : (
              <div className="flex flex-col items-center space-y-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Group • {participants.length} participants
                </p>
                {/* Visual Hierarchy Tag */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium pt-0.5">
                  <span className="flex items-center space-x-1 text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    <Crown className="w-3 h-3" />
                    <span>{creatorCount} Creator</span>
                  </span>
                  <span className="flex items-center space-x-1 text-[#00a884] dark:text-[#25d366] bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{adminCount} Admin{adminCount > 1 ? 's' : ''}</span>
                  </span>
                  {coAdminCount > 0 && (
                    <span className="flex items-center space-x-1 text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20" title="Co-Admins assigned by Admin to manage group when Admin is absent">
                      <Award className="w-3 h-3" />
                      <span>{coAdminCount} Co-Admin{coAdminCount > 1 ? 's' : ''}</span>
                    </span>
                  )}
                  <span className="text-gray-400 px-1.5 py-0.5">
                    {memberCount} Member{memberCount > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            )}

            {/* WhatsApp Quick Actions Bar */}
            <div className="flex items-center justify-center space-x-6 mt-5 pt-4 border-t border-black/5 dark:border-white/5 w-full">
              <button
                onClick={() => {
                  onClose();
                  startCall(activeChat.name, activeChat.avatar, 'audio', activeChat);
                }}
                className="flex flex-col items-center space-y-1.5 text-[#00a884] dark:text-[#25d366] hover:opacity-80 transition-opacity"
              >
                <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-[#00a884]/30 flex items-center justify-center shadow-sm">
                  <Phone className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">Audio</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  startCall(activeChat.name, activeChat.avatar, 'video', activeChat);
                }}
                className="flex flex-col items-center space-y-1.5 text-[#00a884] dark:text-[#25d366] hover:opacity-80 transition-opacity"
              >
                <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-[#00a884]/30 flex items-center justify-center shadow-sm">
                  <Video className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">Video</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  showToast('Search conversation ready');
                }}
                className="flex flex-col items-center space-y-1.5 text-[#00a884] dark:text-[#25d366] hover:opacity-80 transition-opacity"
              >
                <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-[#00a884]/30 flex items-center justify-center shadow-sm">
                  <Search className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">Search</span>
              </button>

              {isGroupChat && isCurrentUserAdmin && (
                <button
                  onClick={() => setShowPermissionsModal(true)}
                  className="flex flex-col items-center space-y-1.5 text-[#00a884] dark:text-[#25d366] hover:opacity-80 transition-opacity"
                >
                  <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-[#00a884]/30 flex items-center justify-center shadow-sm">
                    <Settings className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">Settings</span>
                </button>
              )}
            </div>
          </div>

          {/* About / Description Card */}
          <div
            className={`px-5 py-4 shadow-sm border-y transition-colors ${
              isDarkMode ? 'bg-[#111b21] border-white/5' : 'bg-white border-gray-200'
            }`}
          >
            {isDirectContact ? (
              <div className="space-y-3.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#00a884] dark:text-[#25d366]">
                  About and phone number
                </span>
                <p className="text-sm font-medium text-inherit">
                  {activeChat.status_bio || (activeChat.id === 'c_priya' ? 'Available for SUTRAA calls 🌸' : 'Hey there! I am using SUTRAA.')}
                </p>
                <div className="border-t border-black/5 dark:border-white/5 pt-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium font-mono text-inherit">
                      {activeChat.phone || (activeChat.id === 'c_priya' ? '+91 98765 22222' : '+91 98765 43210')}
                    </p>
                    <p className="text-[11px] text-gray-400">Mobile</p>
                  </div>
                  <div className="flex items-center space-x-2 text-[#00a884]">
                    <button
                      onClick={() => {
                        onClose();
                        startCall(activeChat.name, activeChat.avatar, 'audio', activeChat);
                      }}
                      className="p-2 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={onClose}
                      className="p-2 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#00a884] dark:text-[#25d366]">
                    {isCommunityChat ? 'Community Description' : 'Group Description'}
                  </span>
                  {canEditGroupInfo && !isEditingDescription && (
                    <button
                      onClick={() => {
                        setDescriptionInput(activeChat.description || '');
                        setIsEditingDescription(true);
                      }}
                      className="text-xs text-[#00a884] hover:underline flex items-center space-x-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  )}
                </div>

                {isEditingDescription ? (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={3}
                      value={descriptionInput}
                      onChange={(e) => setDescriptionInput(e.target.value)}
                      placeholder="Add group description..."
                      className={`w-full p-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#00a884] ${
                        isDarkMode ? 'bg-[#202c33] border border-white/10 text-white' : 'bg-gray-100 border border-gray-200 text-gray-900'
                      }`}
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setIsEditingDescription(false)}
                        className="px-3 py-1 rounded-lg text-xs bg-gray-500/20 text-gray-400"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveDescription}
                        className="px-3 py-1 rounded-lg text-xs bg-[#00a884] text-white font-semibold shadow"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed pt-1">
                    {activeChat.description ||
                      (activeChat.is_announcement
                        ? '📢 Welcome to the official CodeBreakers Club announcements channel! Hackathons, campus workshops, and engineering updates will be broadcasted here.'
                        : activeChat.name === 'Tech Enthusiasts'
                        ? '💻 Tech Enthusiasts sub-group: discussing artificial intelligence, web engineering, cloud pipelines, and collaborative software projects.'
                        : `Welcome to ${activeChat.name}! Keep discussions friendly, productive, and respectful.`)}
                  </p>
                )}
                <p className="text-[11px] text-gray-400 pt-1">
                  Created by {participants.find((p) => p.role === 'creator')?.name || 'You'} • SUTRAA Verified
                </p>
              </div>
            )}
          </div>

          {/* Group Permissions Shortcut Card (Creator & Admin Access) */}
          {isGroupChat && (
            <div
              className={`px-5 py-3 shadow-sm border-y transition-colors divide-y ${
                isDarkMode ? 'bg-[#111b21] border-white/5 divide-white/5' : 'bg-white border-gray-200 divide-gray-100'
              }`}
            >
              {isCurrentUserAdmin && (
                <div
                  onClick={() => setShowPermissionsModal(true)}
                  className="py-2 flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-[#00a884] dark:text-[#25d366]" />
                    <div>
                      <p className="text-sm font-semibold text-inherit group-hover:text-[#00a884]">
                        Group permissions
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {permissions.send_messages === 'admins' ? '🔒 Only admins can send messages' : 'Messages: All members'} • {permissions.edit_group_info === 'admins' ? 'Edit: Admins only' : 'Edit: All members'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              )}

              <div className="py-2 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-gray-400" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-inherit">Mute notifications</p>
                    <p className="text-[11px] text-gray-400">
                      {isMuted ? 'Muted until unmuted' : 'Notifications enabled'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsMuted(!isMuted);
                    showToast(isMuted ? 'Notifications unmuted' : 'Notifications muted');
                  }}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                    isMuted ? 'bg-[#00a884]' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      isMuted ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="py-2 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Lock className="w-5 h-5 text-[#00a884] dark:text-[#25d366]" />
                  <div>
                    <p className="text-sm font-medium text-inherit">Encryption</p>
                    <p className="text-[11px] text-gray-400">
                      Messages and calls are end-to-end encrypted. Tap to verify.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          )}

          {/* Members / Participants Section with 3 Designations */}
          {(isGroupChat || isCommunityChat) && (
            <div
              className={`px-5 py-4 shadow-sm border-y transition-colors ${
                isDarkMode ? 'bg-[#111b21] border-white/5' : 'bg-white border-gray-200'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#00a884] dark:text-[#25d366]">
                  {participants.length} participants
                </span>
                <span className="text-xs text-gray-400">
                  {filteredParticipants.length} of {participants.length}
                </span>
              </div>

              {/* Live Member Search Bar (memebers ke upar ek search) */}
              <div className="relative mb-3.5">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchMemberQuery}
                  onChange={(e) => setSearchMemberQuery(e.target.value)}
                  placeholder="Search members..."
                  className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#00a884] transition-all ${
                    isDarkMode
                      ? 'bg-[#202c33] text-white placeholder-gray-500 border border-white/5'
                      : 'bg-gray-100 text-gray-900 placeholder-gray-400 border border-gray-200'
                  }`}
                />
                {searchMemberQuery && (
                  <button
                    onClick={() => setSearchMemberQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Add participant action (checked against permission) */}
              {canAddMembers && (
                <button
                  type="button"
                  onClick={() => setShowAddMemberModal(true)}
                  className={`w-full py-2.5 px-3 mb-2 rounded-xl flex items-center space-x-3 transition-colors ${
                    isDarkMode ? 'hover:bg-white/5 text-[#00a884]' : 'hover:bg-black/5 text-[#00a884]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-[#00a884]/30 flex items-center justify-center text-[#00a884]">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-[#00a884] dark:text-[#25d366]">
                      + Add participant
                    </p>
                    <p className="text-[10px] text-gray-400">Add from your contacts</p>
                  </div>
                </button>
              )}

              {/* Filtered Member list with 3 Designations */}
              <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
                {filteredParticipants.length === 0 ? (
                  <div className="py-6 text-center text-xs text-gray-400">
                    No members match "{searchMemberQuery}"
                  </div>
                ) : (
                  filteredParticipants.map((member) => (
                    <div
                      key={member.id}
                      onClick={() => setSelectedParticipant(member)}
                      className={`flex items-center justify-between p-2 rounded-xl transition-colors cursor-pointer ${
                        isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1 pr-2">
                        <div className="relative flex-shrink-0">
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-10 h-10 rounded-full object-cover border border-black/10 dark:border-white/10"
                          />
                          {member.isOnline && (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25d366] rounded-full border border-white dark:border-[#111b21]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-semibold text-inherit truncate">
                              {member.name}
                            </span>
                            {member.id === 'p_you' && (
                              <span className="text-[10px] text-gray-400">· You</span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-400 truncate">
                            {member.bio || member.phone}
                          </p>
                        </div>
                      </div>

                      {/* Designations Badges: 1) Creator, 2) Admin, 3) Co-Admin, 4) Member */}
                      <div className="flex items-center space-x-1.5 flex-shrink-0">
                        {member.role === 'creator' ? (
                          <span className="text-[10px] font-bold text-amber-500 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full flex items-center space-x-1 shadow-sm">
                            <Crown className="w-3 h-3 text-amber-500" />
                            <span>Group Creator</span>
                          </span>
                        ) : member.role === 'admin' ? (
                          <span className="text-[10px] font-bold text-[#00a884] dark:text-[#25d366] bg-emerald-50 dark:bg-emerald-950/40 border border-[#00a884]/30 px-2 py-0.5 rounded-full flex items-center space-x-1 shadow-sm">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Group Admin</span>
                          </span>
                        ) : member.role === 'co_admin' ? (
                          <span className="text-[10px] font-bold text-blue-500 bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 rounded-full flex items-center space-x-1 shadow-sm" title="Assigned by Admin to manage group when Admin is absent">
                            <Award className="w-3 h-3 text-blue-500" />
                            <span>Co-Admin</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-gray-400 px-1.5">Member</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Contextual Action Button (Exit / Delete) */}
          <div
            className={`px-5 py-3 shadow-sm border-y transition-colors ${
              isDarkMode ? 'bg-[#111b21] border-white/5' : 'bg-white border-gray-200'
            }`}
          >
            {isCommunityChat ? (
              <button
                type="button"
                onClick={handleInitiateExit}
                className="w-full py-3 px-3 text-red-500 hover:bg-red-500/10 active:bg-red-500/20 rounded-xl flex items-center space-x-3 transition-colors font-medium text-sm"
              >
                <LogOut className="w-5 h-5 text-red-500 flex-shrink-0" />
                <span className="font-semibold">Exit Community</span>
              </button>
            ) : isGroupChat ? (
              <button
                type="button"
                onClick={handleInitiateExit}
                className="w-full py-3 px-3 text-red-500 hover:bg-red-500/10 active:bg-red-500/20 rounded-xl flex items-center space-x-3 transition-colors font-medium text-sm"
              >
                <LogOut className="w-5 h-5 text-red-500 flex-shrink-0" />
                <span className="font-semibold">Exit Group</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleInitiateExit}
                className="w-full py-3 px-3 text-red-500 hover:bg-red-500/10 active:bg-red-500/20 rounded-xl flex items-center space-x-3 transition-colors font-medium text-sm"
              >
                <Trash2 className="w-5 h-5 text-red-500 flex-shrink-0" />
                <span className="font-semibold">Delete Chat / Contact</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PARTICIPANT ACTION MODAL (Message, Make Admin, Remove, Transfer Creator) */}
      {selectedParticipant && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-slideDown"
          onClick={() => setSelectedParticipant(null)}
        >
          <div
            className={`w-full max-w-sm rounded-2xl p-4 shadow-2xl ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with avatar & role badge */}
            <div className="flex items-center space-x-3 pb-3 border-b border-black/5 dark:border-white/5 mb-2">
              <img
                src={selectedParticipant.avatar}
                alt={selectedParticipant.name}
                className="w-12 h-12 rounded-full object-cover border"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center space-x-1.5">
                  <h4 className="font-bold text-sm truncate">{selectedParticipant.name}</h4>
                  {selectedParticipant.id === 'p_you' && (
                    <span className="text-[10px] text-gray-400">· You</span>
                  )}
                </div>
                <div className="mt-0.5">
                  {selectedParticipant.role === 'creator' ? (
                    <span className="text-[10px] font-bold text-amber-500 flex items-center space-x-1">
                      <Crown className="w-3 h-3 text-amber-500" />
                      <span>Group Creator</span>
                    </span>
                  ) : selectedParticipant.role === 'admin' ? (
                    <span className="text-[10px] font-bold text-[#00a884] dark:text-[#25d366] flex items-center space-x-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Group Admin</span>
                    </span>
                  ) : selectedParticipant.role === 'co_admin' ? (
                    <span className="text-[10px] font-bold text-blue-500 flex items-center space-x-1">
                      <Award className="w-3 h-3" />
                      <span>Co-Admin (Deputy Admin)</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-gray-400">Member</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedParticipant(null)}
                className="p-1 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Actions list */}
            <div className="space-y-1 text-xs font-semibold">
              {/* Direct message & calls */}
              {selectedParticipant.id !== 'p_you' && (
                <>
                  <button
                    onClick={() => {
                      onClose();
                      createNewChat({
                        name: selectedParticipant.name,
                        phone: selectedParticipant.phone,
                        avatar: selectedParticipant.avatar,
                        type: 'direct'
                      });
                    }}
                    className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 ${
                      isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 text-[#00a884]" />
                    <span>Message {selectedParticipant.name}</span>
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      startCall(selectedParticipant.name, selectedParticipant.avatar, 'audio');
                    }}
                    className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 ${
                      isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                    }`}
                  >
                    <Phone className="w-4 h-4 text-[#00a884]" />
                    <span>Audio call</span>
                  </button>
                </>
              )}

              {/* ADMIN & CREATOR PRIVILEGES (ENFORCING RULES) */}
              {isCurrentUserAdmin && selectedParticipant.id !== 'p_you' && (
                <div className="pt-1.5 border-t border-black/5 dark:border-white/5 space-y-1">
                  {/* Rule 1: Member -> Promote to Admin or Assign as Co-Admin */}
                  {selectedParticipant.role === 'member' && (
                    <>
                      <button
                        onClick={() => handlePromoteAdmin(selectedParticipant.id)}
                        className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-[#00a884] ${
                          isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Make group admin</span>
                      </button>

                      {/* Co-Admin assignment: Admin or Creator assigns Co-Admin */}
                      <button
                        onClick={() => handlePromoteCoAdmin(selectedParticipant.id)}
                        className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-blue-500 ${
                          isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                        }`}
                      >
                        <Award className="w-4 h-4 text-blue-500" />
                        <div className="text-left">
                          <p>Assign as Co-Admin 🎖️</p>
                          <p className="text-[10px] text-gray-400 font-normal">Acts when Admin is absent or inactive</p>
                        </div>
                      </button>
                    </>
                  )}

                  {/* Rule 2: Co-Admin -> Promote to Admin or Dismiss as Co-Admin */}
                  {selectedParticipant.role === 'co_admin' && (
                    <>
                      <button
                        onClick={() => handlePromoteAdmin(selectedParticipant.id)}
                        className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-[#00a884] ${
                          isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Promote to Full Admin</span>
                      </button>

                      <button
                        onClick={() => handleDemoteCoAdmin(selectedParticipant.id)}
                        className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-blue-400 ${
                          isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                        }`}
                      >
                        <UserX className="w-4 h-4" />
                        <span>Dismiss as Co-Admin</span>
                      </button>
                    </>
                  )}

                  {/* Rule 3: Admin -> Creator can demote or change to Co-Admin */}
                  {selectedParticipant.role === 'admin' && (
                    <>
                      {isCurrentUserCreator ? (
                        <>
                          <button
                            onClick={() => handlePromoteCoAdmin(selectedParticipant.id)}
                            className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-blue-400 ${
                              isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                            }`}
                          >
                            <Award className="w-4 h-4" />
                            <span>Change to Co-Admin</span>
                          </button>
                          <button
                            onClick={() => handleDemoteAdmin(selectedParticipant.id)}
                            className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-amber-500 ${
                              isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                            }`}
                          >
                            <UserX className="w-4 h-4" />
                            <span>Dismiss as admin</span>
                          </button>
                        </>
                      ) : (
                        <div className="py-2 px-3 text-[11px] text-gray-400 flex items-center space-x-2">
                          <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span>Group Admin (Can be modified only by Creator)</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Rule 4: Creator can transfer Creator ownership */}
                  {isCurrentUserCreator && selectedParticipant.role !== 'creator' && (
                    <button
                      onClick={() => handleTransferCreatorOwnership(selectedParticipant.id)}
                      className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-amber-500 ${
                        isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'
                      }`}
                    >
                      <Crown className="w-4 h-4" />
                      <span>Transfer Creator Ownership 👑</span>
                    </button>
                  )}

                  {/* Rule 3: Removing participant: CREATOR CANNOT BE REMOVED BY ANYONE! */}
                  {selectedParticipant.role === 'creator' ? (
                    <div className="py-2.5 px-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] flex items-center space-x-2 font-normal">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Group Creator cannot be removed by admins.</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleRemoveParticipant(selectedParticipant.id)}
                      className={`w-full py-2.5 px-3 rounded-xl flex items-center space-x-3 text-red-500 ${
                        isDarkMode ? 'hover:bg-red-500/10' : 'hover:bg-red-50'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove {selectedParticipant.name}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP GROUP PERMISSIONS MODAL */}
      {showPermissionsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-scaleIn">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/5 mb-3">
              <div className="flex items-center space-x-2 text-[#00a884] dark:text-[#25d366]">
                <Shield className="w-5 h-5" />
                <h3 className="font-bold text-base text-inherit">Group permissions</h3>
              </div>
              <button
                onClick={() => setShowPermissionsModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Permission 1: Edit group settings */}
              <div>
                <p className="font-semibold text-sm">Edit group settings</p>
                <p className="text-[11px] text-gray-400 mb-2">
                  Choose who can change this group's name, icon, and description.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {['all', 'admins'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        const updated = updateGroupPermissions(activeChat.id, { edit_group_info: val });
                        setGroupData(updated);
                        showToast(`Edit info: ${val === 'all' ? 'All members' : 'Only admins'}`);
                      }}
                      className={`py-2 px-3 rounded-xl font-semibold border transition-all ${
                        permissions.edit_group_info === val
                          ? 'bg-[#00a884] text-white border-[#00a884] shadow'
                          : isDarkMode
                          ? 'border-white/10 hover:bg-white/5 text-gray-300'
                          : 'border-gray-200 hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {val === 'all' ? 'All members' : 'Only admins'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Permission 2: Send messages */}
              <div>
                <p className="font-semibold text-sm">Send messages</p>
                <p className="text-[11px] text-gray-400 mb-2">
                  Choose who can send messages to this group.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {['all', 'admins'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        const updated = updateGroupPermissions(activeChat.id, { send_messages: val });
                        setGroupData(updated);
                        showToast(`Send messages: ${val === 'all' ? 'All members' : 'Only admins'}`);
                      }}
                      className={`py-2 px-3 rounded-xl font-semibold border transition-all ${
                        permissions.send_messages === val
                          ? 'bg-[#00a884] text-white border-[#00a884] shadow'
                          : isDarkMode
                          ? 'border-white/10 hover:bg-white/5 text-gray-300'
                          : 'border-gray-200 hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {val === 'all' ? 'All members' : 'Only admins'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Permission 3: Add other members */}
              <div>
                <p className="font-semibold text-sm">Add other members</p>
                <p className="text-[11px] text-gray-400 mb-2">
                  Choose who can add new participants to this group.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {['all', 'admins'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        const updated = updateGroupPermissions(activeChat.id, { add_members: val });
                        setGroupData(updated);
                        showToast(`Add members: ${val === 'all' ? 'All members' : 'Only admins'}`);
                      }}
                      className={`py-2 px-3 rounded-xl font-semibold border transition-all ${
                        permissions.add_members === val
                          ? 'bg-[#00a884] text-white border-[#00a884] shadow'
                          : isDarkMode
                          ? 'border-white/10 hover:bg-white/5 text-gray-300'
                          : 'border-gray-200 hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {val === 'all' ? 'All members' : 'Only admins'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowPermissionsModal(false)}
              className="w-full mt-5 py-2.5 bg-[#00a884] text-white rounded-xl text-xs font-semibold shadow"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* CREATOR EXIT SAFEGUARD: ASSIGN NEW CREATOR BEFORE EXITING */}
      {showCreatorTransferModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-scaleIn">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-3">
              <Crown className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-center mb-1">
              Assign New Group Creator
            </h3>
            <p className="text-xs text-gray-400 text-center leading-relaxed mb-4">
              As the Creator of this group, you must assign Creator ownership to another member before exiting.
            </p>

            <div className="space-y-1.5 max-h-48 overflow-y-auto mb-4 border border-black/10 dark:border-white/10 rounded-xl p-2">
              {participants
                .filter((p) => p.id !== 'p_you')
                .map((m) => (
                  <div
                    key={m.id}
                    onClick={() => setTransferTargetMemberId(m.id)}
                    className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                      transferTargetMemberId === m.id
                        ? 'bg-amber-500/15 border border-amber-500/40 text-amber-500 font-bold'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={m.avatar}
                        alt={m.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs">{m.name}</p>
                        <p className="text-[10px] text-gray-400">{m.role || 'Member'}</p>
                      </div>
                    </div>
                    {transferTargetMemberId === m.id && <Check className="w-4 h-4 text-amber-500" />}
                  </div>
                ))}
            </div>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setShowCreatorTransferModal(false)}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gray-500/20 text-gray-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatorTransferAndExit}
                className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shadow"
              >
                Assign & Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Standard Exit / Delete Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl animate-scaleIn ${
              isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center mx-auto mb-3">
              {isDirectContact ? (
                <Trash2 className="w-6 h-6 text-red-500" />
              ) : (
                <LogOut className="w-6 h-6 text-red-500" />
              )}
            </div>

            <h3 className="text-base font-bold text-center mb-1.5">
              {isCommunityChat
                ? `Exit "${activeChat.name}" Community?`
                : isGroupChat
                ? `Exit "${activeChat.name}" Group?`
                : `Delete Chat with "${activeChat.name}"?`}
            </h3>

            <p className="text-xs text-gray-500 dark:text-gray-400 text-center leading-relaxed mb-5">
              {isCommunityChat
                ? 'You will leave all groups in this community and stop receiving announcement updates.'
                : isGroupChat
                ? 'You will no longer be able to send or receive messages in this group.'
                : 'This will remove this conversation from your chats list. You can start a new chat with them anytime from your contacts (+ New Chat).'}
            </p>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/15 text-gray-200'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
              >
                {isCommunityChat
                  ? 'Exit Community'
                  : isGroupChat
                  ? 'Exit Group'
                  : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Native: Add Participants from Contacts Modal */}
      {showAddMemberModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div
            className={`w-full sm:max-w-md h-[88vh] sm:h-[80vh] sm:max-h-[640px] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200 relative ${
              isDarkMode
                ? 'bg-[#111b21] text-[#e9edef] border border-gray-800'
                : 'bg-white text-gray-900 border border-gray-200'
            }`}
          >
            {/* Header */}
            <div
              className={`p-3.5 px-4 flex items-center justify-between shrink-0 shadow-sm transition-colors ${
                isDarkMode ? 'bg-[#202c33] text-white' : 'bg-[#008069] text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMemberModal(false);
                    setSelectedContactsToAdd([]);
                    setAddContactSearch('');
                  }}
                  className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
                  title="Close"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h3 className="text-base font-bold leading-tight">Add participants</h3>
                  <p className="text-[11px] text-white/80 font-medium">
                    {selectedContactsToAdd.length} of {allUserContacts.length} selected
                  </p>
                </div>
              </div>

              {selectedContactsToAdd.length > 0 && (
                <button
                  type="button"
                  onClick={handleAddSelectedContactsSubmit}
                  className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-white text-[#008069] hover:bg-gray-100 shadow transition-colors flex items-center space-x-1"
                >
                  <span>Add ({selectedContactsToAdd.length})</span>
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Selected Members Chips Tray */}
            {selectedContactsToAdd.length > 0 && (
              <div className="p-3 border-b border-black/5 dark:border-white/5 flex items-center space-x-3 overflow-x-auto bg-black/[0.02] dark:bg-white/[0.02] shrink-0">
                {selectedContactsToAdd.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex flex-col items-center shrink-0 space-y-1 relative group"
                  >
                    <div className="relative">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-11 h-11 rounded-full object-cover border-2 border-[#00a884]"
                      />
                      <button
                        type="button"
                        onClick={() => toggleContactToAdd(contact)}
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gray-500 hover:bg-red-500 text-white flex items-center justify-center shadow"
                        title="Remove"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <span className="text-[10px] font-semibold truncate max-w-[54px] text-center">
                      {contact.name.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Live Search Input */}
            <div className="p-3 border-b border-black/5 dark:border-white/5">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search contacts from address book..."
                  value={addContactSearch}
                  onChange={(e) => setAddContactSearch(e.target.value)}
                  className={`w-full pl-9 pr-4 py-1.5 text-xs rounded-full outline-none border transition-colors ${
                    isDarkMode
                      ? 'bg-[#202c33] border-gray-700 text-white placeholder-gray-400 focus:border-[#00a884]'
                      : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-[#00a884]'
                  }`}
                />
                {addContactSearch && (
                  <button
                    onClick={() => setAddContactSearch('')}
                    className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Contacts from Address Book List */}
            <div className="flex-1 overflow-y-auto divide-y divide-black/5 dark:divide-white/5 pb-20">
              <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Contacts on SUTRAA
              </div>

              {filteredAddContacts.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold">No contacts found</p>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto">
                    No contacts matching &ldquo;{addContactSearch}&rdquo; in your address book.
                  </p>
                </div>
              ) : (
                filteredAddContacts.map((contact) => {
                  const alreadyInGroup = isContactInGroup(contact);
                  const isSelected = selectedContactsToAdd.some((c) => c.id === contact.id);

                  return (
                    <div
                      key={contact.id}
                      onClick={() => !alreadyInGroup && toggleContactToAdd(contact)}
                      className={`flex items-center justify-between px-4 py-2.5 transition-colors ${
                        alreadyInGroup
                          ? 'opacity-60 cursor-not-allowed bg-black/[0.02] dark:bg-white/[0.02]'
                          : 'hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                        <div className="relative shrink-0">
                          <img
                            src={contact.avatar}
                            alt={contact.name}
                            className="w-11 h-11 rounded-full object-cover border border-black/5 dark:border-white/10"
                          />
                          {contact.is_online && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#25d366] border-2 border-white dark:border-[#111b21] rounded-full shadow" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-semibold truncate leading-tight">
                              {contact.name}
                            </h4>
                            {alreadyInGroup && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300">
                                Already in group
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                            {contact.phone || contact.status}
                          </p>
                        </div>
                      </div>

                      {/* WhatsApp Checkbox Bubble */}
                      {!alreadyInGroup && (
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                            isSelected
                              ? 'bg-[#00a884] border-[#00a884] text-white scale-105'
                              : 'border-gray-400 dark:border-gray-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Floating Green Checkmark Action Button */}
            {selectedContactsToAdd.length > 0 && (
              <button
                type="button"
                onClick={handleAddSelectedContactsSubmit}
                className="absolute bottom-5 right-5 w-14 h-14 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white shadow-2xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 animate-in zoom-in-75 duration-200"
                title="Add selected participants"
              >
                <Check className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Full Avatar Lightbox */}
      {fullAvatarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 cursor-pointer"
          onClick={() => setFullAvatarOpen(false)}
        >
          <button
            onClick={() => setFullAvatarOpen(false)}
            className="absolute top-4 right-4 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeChat.avatar}
            alt={activeChat.name}
            className="max-w-[85vw] max-h-[75vh] object-contain rounded-2xl shadow-2xl"
          />
          <p className="text-white font-semibold text-base mt-4">{activeChat.name}</p>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 bg-[#111b21] text-white px-4 py-2.5 rounded-full shadow-2xl border border-white/10 text-xs font-medium flex items-center space-x-2 animate-bounce">
          <Check className="w-4 h-4 text-[#25d366]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
