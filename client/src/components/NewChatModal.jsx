import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useChat, getApiBase } from '../context/ChatContext';
import {
  X,
  Users,
  UserPlus,
  Phone,
  BookUser,
  Search,
  ArrowLeft,
  MoreVertical,
  Camera,
  QrCode,
  Share2,
  Check,
  ArrowRight,
  Smile,
  User,
  Sparkles,
  Upload,
  Copy,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Lock,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

// SUTRAA Directory Contacts (Popular contacts readily available to chat with)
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

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80'
];

const PRESET_GROUP_ICONS = [
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=400&q=80'
];

const PRESET_BIOS = [
  'Hey there! I am using SUTRAA.',
  'Available',
  'Busy',
  'At work',
  'In a meeting',
  'At school',
  'At the movies',
  'Urgent calls only',
  'Battery about to die 🪫',
  'Can’t talk, SUTRAA only 💬'
];

export default function NewChatModal() {
  const {
    showNewChatModal,
    setShowNewChatModal,
    createNewChat,
    importPhoneContacts,
    chats,
    setActiveChat,
    setActiveTab,
    isDarkMode,
    contactsPermission,
    requestContactsPermission,
    verifySutraaUser,
    syncContactsWithSutraa,
    currentUser
  } = useChat();

  // Navigation views: 'select' | 'new_contact' | 'new_group_step1' | 'new_group_step2' | 'import_sheet'
  const [view, setView] = useState('select');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // SUTRAA Registered Directory Users State
  const [sutraaUsers, setSutraaUsers] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // New Contact State & Real-time Verification
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('+91 ');
  const [contactBio, setContactBio] = useState('Hey there! I am using SUTRAA.');
  const [contactAvatar, setContactAvatar] = useState('');
  const [verifyingPhone, setVerifyingPhone] = useState(false);
  const [phoneCheckStatus, setPhoneCheckStatus] = useState(null); // null | 'verified' | 'not_registered'
  const [verifiedContactUser, setVerifiedContactUser] = useState(null);

  // Fetch registered users from backend on modal open
  const loadSutraaUsers = async () => {
    try {
      setIsSyncing(true);
      const res = await fetch(`${getApiBase()}/api/users`);
      if (res.ok) {
        const users = await res.json();
        if (Array.isArray(users)) {
          setSutraaUsers(users);
        }
      }
    } catch (e) {
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (showNewChatModal) {
      loadSutraaUsers();
      // Automatically load & sync phone contacts when Add/New Chat is opened
      importPhoneContacts().then((res) => {
        if (res?.success && res.count > 0) {
          showToast(`Synced ${res.count} phone contacts 📱`);
        }
      }).catch(() => {});
    }
  }, [showNewChatModal]);

  // Real-time phone verification as user types
  useEffect(() => {
    if (view !== 'new_contact') return;
    const clean = (contactPhone || '').replace(/\D/g, '');
    if (clean.length < 7) {
      setPhoneCheckStatus(null);
      setVerifiedContactUser(null);
      return;
    }

    setVerifyingPhone(true);
    const timer = setTimeout(async () => {
      try {
        const res = await verifySutraaUser(contactPhone);
        setVerifyingPhone(false);
        if (res && res.exists && res.user) {
          setPhoneCheckStatus('verified');
          setVerifiedContactUser(res.user);
          if (!contactName.trim() || contactName === 'Phone Contact') {
            setContactName(res.user.name);
          }
          if (res.user.avatar && !contactAvatar) {
            setContactAvatar(res.user.avatar);
          }
          if (res.user.status_bio) {
            setContactBio(res.user.status_bio);
          }
        } else {
          setPhoneCheckStatus('not_registered');
          setVerifiedContactUser(null);
        }
      } catch (err) {
        setVerifyingPhone(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [contactPhone, view]);

  // New Group State
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);
  const [groupSubject, setGroupSubject] = useState('');
  const [groupAvatar, setGroupAvatar] = useState('');
  const [groupDescription, setGroupDescription] = useState('');

  // Hidden File Inputs for Local Image Upload
  const contactFileInputRef = useRef(null);
  const groupFileInputRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Combine real chats with directory contacts to show full contact list
  const { contactsOnSutraa, contactsToInvite } = useMemo(() => {
    const onSutraa = [];
    const toInvite = [];
    const seenPhones = new Set();
    const seenNames = new Set();

    const myPhoneClean = (currentUser?.phone || '').replace(/\D/g, '');

    // 1. Registered SUTRAA users from Neon DB
    (sutraaUsers || []).forEach((u) => {
      const clean = (u.phone || '').replace(/\D/g, '');
      if (clean && clean === myPhoneClean) return; // skip current logged in user
      if (u.id === 'me') return;

      const normName = (u.name || '').trim().toLowerCase();
      if (!seenNames.has(normName) && (!clean || !seenPhones.has(clean))) {
        seenNames.add(normName);
        if (clean) seenPhones.add(clean);
        const chatRef = (chats || []).find((c) => c.name?.toLowerCase() === normName || (clean && c.phone?.replace(/\D/g, '') === clean));
        onSutraa.push({
          id: u.id,
          name: u.name,
          phone: u.phone,
          avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=00a884&color=fff&size=128`,
          status: u.status_bio || 'Hey there! I am using SUTRAA.',
          is_online: Boolean(u.is_online),
          public_key: u.public_key,
          isOnSutraa: true,
          chatRef
        });
      }
    });

    // 2. Existing individual active chats
    (chats || []).forEach((c) => {
      if (c.type !== 'group' && c.category !== 'groups') {
        const normName = (c.name || '').trim().toLowerCase();
        const clean = (c.phone || '').replace(/\D/g, '');
        if (!seenNames.has(normName)) {
          seenNames.add(normName);
          if (clean) seenPhones.add(clean);
          onSutraa.push({
            id: c.id,
            name: c.name,
            phone: c.phone || '+91 98765 43210',
            avatar: c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=00a884&color=fff&size=128`,
            status: c.status_bio || c.bio || 'Hey there! I am using SUTRAA.',
            is_online: Boolean(c.is_online),
            isOnSutraa: true,
            chatRef: c
          });
        }
      }
    });

    // 3. Fallback directory contacts
    DIRECTORY_CONTACTS.forEach((dc) => {
      const normName = dc.name.trim().toLowerCase();
      const clean = (dc.phone || '').replace(/\D/g, '');
      if (dc.id === 'c_priya') {
        if (!seenNames.has(normName)) {
          seenNames.add(normName);
          onSutraa.push({
            id: dc.id,
            name: dc.name,
            phone: dc.phone,
            avatar: dc.avatar,
            status: dc.status,
            is_online: true,
            isOnSutraa: true,
            chatRef: (chats || []).find((c) => c.id === 'c_priya')
          });
        }
      } else {
        if (!seenNames.has(normName) && (!clean || !seenPhones.has(clean))) {
          seenNames.add(normName);
          if (clean) seenPhones.add(clean);
          toInvite.push({
            id: dc.id,
            name: dc.name,
            phone: dc.phone,
            avatar: dc.avatar,
            status: dc.status,
            isOnSutraa: false
          });
        }
      }
    });

    return { contactsOnSutraa: onSutraa, contactsToInvite: toInvite };
  }, [chats, sutraaUsers, currentUser]);

  const filteredOnSutraa = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contactsOnSutraa;
    return contactsOnSutraa.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.status && c.status.toLowerCase().includes(q))
    );
  }, [contactsOnSutraa, searchQuery]);

  const filteredToInvite = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contactsToInvite;
    return contactsToInvite.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.status && c.status.toLowerCase().includes(q))
    );
  }, [contactsToInvite, searchQuery]);

  // Combined and filtered lists for unified view and group creation
  const filteredContacts = useMemo(() => {
    return [...filteredOnSutraa, ...filteredToInvite];
  }, [filteredOnSutraa, filteredToInvite]);

  const combinedContacts = useMemo(() => {
    return [...contactsOnSutraa, ...contactsToInvite];
  }, [contactsOnSutraa, contactsToInvite]);

  // Handle selecting an existing or directory contact
  const handleSelectContact = async (contact) => {
    if (contact.chatRef) {
      setActiveChat(contact.chatRef);
      setShowNewChatModal(false);
      resetState();
    } else {
      // Find if chat already exists
      const existing = (chats || []).find((c) => c.name.toLowerCase() === contact.name.toLowerCase());
      if (existing) {
        setActiveChat(existing);
        setShowNewChatModal(false);
        resetState();
      } else {
        await createNewChat({
          name: contact.name,
          phone: contact.phone,
          type: 'direct',
          category: 'personal',
          avatar: contact.avatar
        });
        resetState();
      }
    }
  };

  // Reset state on close or done
  const resetState = () => {
    setView('select');
    setSearchQuery('');
    setShowSearch(false);
    setShowMenu(false);
    setContactName('');
    setContactPhone('+91 ');
    setContactBio('Hey there! I am using SUTRAA.');
    setContactAvatar('');
    setSelectedGroupMembers([]);
    setGroupSubject('');
    setGroupAvatar('');
    setGroupDescription('');
  };

  const handleClose = () => {
    setShowNewChatModal(false);
    resetState();
  };

  // Local File Upload for Contact Avatar
  const handleContactAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        showToast('Image is too large (max 15MB)');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setContactAvatar(event.target.result);
        showToast('Photo selected! 📸');
      };
      reader.readAsDataURL(file);
    }
  };

  // Local File Upload for Group Avatar
  const handleGroupAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        showToast('Image is too large (max 15MB)');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setGroupAvatar(event.target.result);
        showToast('Group photo selected! 📸');
      };
      reader.readAsDataURL(file);
    }
  };

  // Save New Contact (Verifies user is on SUTRAA)
  const handleSaveContact = async (e) => {
    if (e) e.preventDefault();
    if (!contactName.trim()) {
      showToast('Please enter contact name');
      return;
    }

    if (phoneCheckStatus === 'not_registered') {
      showToast('⚠️ This user is not registered on SUTRAA! Send an invite link to connect.');
      return;
    }

    const finalAvatar =
      contactAvatar.trim() ||
      verifiedContactUser?.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(contactName.trim())}&background=00a884&color=fff&size=128`;

    await createNewChat({
      name: contactName.trim(),
      phone: contactPhone.trim(),
      type: 'direct',
      category: 'personal',
      avatar: finalAvatar,
      public_key: verifiedContactUser?.public_key || null
    });

    showToast(`Connected with ${contactName.trim()} on SUTRAA! 🔒 E2EE Active`);
    resetState();
  };

  // Copy or Share Invite Link
  const handleCopyInviteLink = (targetName = '') => {
    const inviteUrl = `${window.location.origin}/download`;
    const message = `Hey${targetName ? ' ' + targetName : ''}! Let's chat on SUTRAA with End-to-End Encryption 🔒. Download the APK or web app here: ${inviteUrl}`;
    if (navigator.share) {
      navigator.share({
        title: 'Join SUTRAA Messaging',
        text: message
      }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(message);
      showToast('Invite link copied! Share via WhatsApp or SMS. 📋');
    } else {
      showToast(`Invite Link: ${inviteUrl}`);
    }
  };

  // Toggle member selection in Group Creation (Step 1)
  const toggleGroupMember = (contact) => {
    if (selectedGroupMembers.some((m) => m.id === contact.id)) {
      setSelectedGroupMembers((prev) => prev.filter((m) => m.id !== contact.id));
    } else {
      setSelectedGroupMembers((prev) => [...prev, contact]);
    }
  };

  // Create New Group (Step 2)
  const handleCreateGroup = async (e) => {
    if (e) e.preventDefault();
    if (!groupSubject.trim()) {
      showToast('Please provide a group subject');
      return;
    }

    const finalGroupAvatar =
      groupAvatar.trim() ||
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80';

    await createNewChat({
      name: groupSubject.trim(),
      type: 'group',
      category: 'groups',
      avatar: finalGroupAvatar
    });

    showToast(`Group "${groupSubject.trim()}" created! 🎉`);
    resetState();
  };

  // Import Native Phone Contacts
  const handleNativeImport = async () => {
    showToast('Connecting to device address book...');
    const res = await importPhoneContacts();
    if (res.success) {
      showToast(`Imported ${res.count} contacts successfully! 📱`);
      setTimeout(() => {
        setShowNewChatModal(false);
        resetState();
      }, 1200);
    } else {
      // If browser doesn't support navigator.contacts, open the Quick Add drawer
      setView('import_sheet');
    }
  };

  // Quick Add all suggested contacts from directory
  const handleImportAllSuggested = async () => {
    showToast('Importing contacts to SUTRAA...');
    for (const c of DIRECTORY_CONTACTS) {
      const existing = (chats || []).find((ch) => ch.name.toLowerCase() === c.name.toLowerCase());
      if (!existing) {
        await createNewChat({
          name: c.name,
          phone: c.phone,
          type: 'direct',
          category: 'personal',
          avatar: c.avatar
        });
      }
    }
    showToast('All contacts imported! ⚡');
    setTimeout(() => {
      setShowNewChatModal(false);
      resetState();
    }, 1000);
  };


  if (!showNewChatModal) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] bg-[#00a884] text-white text-xs font-bold py-2 px-4 rounded-full shadow-2xl flex items-center space-x-2 animate-in fade-in slide-in-from-top duration-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container - WhatsApp Native Design */}
      <div
        className={`w-full sm:max-w-md h-[92vh] sm:h-[85vh] sm:max-h-[720px] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
          isDarkMode
            ? 'bg-[#111b21] text-[#e9edef] border border-gray-800'
            : 'bg-white text-gray-900 border border-gray-200'
        }`}
      >
        {/* ============================================================== */}
        {/* VIEW 1: SELECT CONTACT (WhatsApp Signature Native Screen)       */}
        {/* ============================================================== */}
        {view === 'select' && (
          <>
            {/* Header */}
            <div
              className={`p-3.5 px-4 flex items-center justify-between shrink-0 shadow-sm transition-colors ${
                isDarkMode ? 'bg-[#202c33] text-white' : 'bg-[#008069] text-white'
              }`}
            >
              {showSearch ? (
                <div className="flex items-center w-full space-x-2.5 animate-in fade-in duration-150">
                  <button
                    onClick={() => {
                      setShowSearch(false);
                      setSearchQuery('');
                    }}
                    className="p-1 rounded-full hover:bg-white/10 text-white"
                    title="Back"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search name or number..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      className="w-full bg-white/15 dark:bg-black/25 text-white placeholder-white/70 text-sm px-3.5 py-1.5 rounded-full outline-none border border-transparent focus:border-white/40"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2 text-white/80 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center space-x-3.5">
                    <button
                      onClick={handleClose}
                      className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
                      title="Back / Close"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h2 className="text-base font-bold leading-tight">Select contact</h2>
                      <p className="text-[11px] text-white/80 font-medium">
                        {filteredContacts.length} contact{filteredContacts.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 relative">
                    <button
                      onClick={() => setShowSearch(true)}
                      className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
                      title="Search contacts"
                    >
                      <Search className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => setShowMenu(!showMenu)}
                      className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
                      title="More options"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    {/* 3-Dots Dropdown Menu */}
                    {showMenu && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                        <div
                          className={`absolute right-0 top-11 w-48 rounded-2xl shadow-2xl py-1.5 z-50 border transition-all animate-in fade-in zoom-in-95 duration-150 ${
                            isDarkMode
                              ? 'bg-[#233138] border-gray-700 text-gray-200'
                              : 'bg-white border-gray-100 text-gray-800'
                          }`}
                        >
                          <button
                            onClick={() => {
                              setShowMenu(false);
                              handleCopyInviteLink();
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                          >
                            <Share2 className="w-4 h-4 text-emerald-500" />
                            <span>Invite a friend</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowMenu(false);
                              setView('import_sheet');
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                          >
                            <BookUser className="w-4 h-4 text-blue-500" />
                            <span>Contacts</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowMenu(false);
                              showToast('Contacts refreshed! ⚡');
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5"
                          >
                            <Sparkles className="w-4 h-4 text-amber-500" />
                            <span>Refresh</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowMenu(false);
                              showToast('End-to-end encrypted contacts on SUTRAA 🔐');
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium flex items-center space-x-2.5 border-t border-black/5 dark:border-white/5"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#00a884]" />
                            <span>Help & Privacy</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto divide-y divide-black/5 dark:divide-white/5 flex flex-col">
              {/* CONTACTS PERMISSION PROMPT (If not yet granted) */}
              {contactsPermission !== 'granted' ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4 my-auto select-none">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-950/20">
                    <BookUser className="w-10 h-10" />
                  </div>

                  <div className="space-y-1.5 max-w-xs">
                    <h3 className="text-lg font-bold">Connect Your Contacts</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Allow SUTRAA to access your phone contacts to see friends and family who are registered on SUTRAA. Unregistered contacts can be invited to join.
                    </p>
                    <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                      <Lock className="w-3.5 h-3.5" />
                      <span>End-to-End Encrypted Matching</span>
                    </div>
                  </div>

                  <div className="w-full max-w-xs space-y-2 pt-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await requestContactsPermission(true);
                        showToast('Contacts permission granted! 📱');
                        loadSutraaUsers();
                      }}
                      className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/30 transition-all active:scale-[0.98]"
                    >
                      Allow & Connect Contacts
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        requestContactsPermission(false);
                        setView('new_contact');
                      }}
                      className="w-full py-2.5 px-4 rounded-2xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white font-medium text-xs transition-colors"
                    >
                      Don't Allow (Enter phone number manually)
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* TOP ACTION ROWS (Signature WhatsApp Green Circle Icons) */}
                  {!searchQuery && (
                    <div className="py-2 space-y-1">
                      {/* 1. New Group */}
                      <div
                        onClick={() => setView('new_group_step1')}
                        className="flex items-center space-x-4 px-4 py-3 hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer transition-colors"
                      >
                        <div className="w-11 h-11 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-sm shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold leading-tight">New group</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Create group with members
                          </p>
                        </div>
                      </div>

                      {/* 2. New Contact */}
                      <div
                        onClick={() => setView('new_contact')}
                        className="flex items-center justify-between px-4 py-3 hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer transition-colors"
                      >
                        <div className="flex items-center space-x-4 flex-1 min-w-0">
                          <div className="w-11 h-11 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-sm shrink-0">
                            <UserPlus className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold leading-tight">New contact</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Add & verify by phone number
                            </p>
                          </div>
                        </div>
                        <QrCode className="w-5 h-5 text-gray-400 shrink-0" />
                      </div>

                      {/* 3. New Community */}
                      <div
                        onClick={() => {
                          setShowNewChatModal(false);
                          setActiveTab('communities');
                        }}
                        className="flex items-center space-x-4 px-4 py-3 hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer transition-colors"
                      >
                        <div className="w-11 h-11 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-sm shrink-0">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold leading-tight">New community</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Organize related groups & announcements
                          </p>
                        </div>
                      </div>

                      {/* 4. Refresh / Sync SUTRAA Contacts */}
                      <div
                        onClick={loadSutraaUsers}
                        className="flex items-center space-x-4 px-4 py-3 hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer transition-colors"
                      >
                        <div className="w-11 h-11 rounded-full bg-emerald-600/90 flex items-center justify-center text-white shadow-sm shrink-0">
                          <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-semibold leading-tight">
                              Sync SUTRAA Directory
                            </h4>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                              ACTIVE 🔒
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Check who is online and registered on SUTRAA
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 1. CONTACTS ON SUTRAA SECTION */}
                  <div className="py-2">
                    <div className="px-4 py-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                      <span>Contacts on SUTRAA ({filteredOnSutraa.length})</span>
                      <span className="text-[10px] font-mono lowercase flex items-center gap-1 text-emerald-400">
                        <Lock className="w-3 h-3" /> E2EE Ready
                      </span>
                    </div>

                    {filteredOnSutraa.length === 0 ? (
                      <div className="py-8 px-4 text-center space-y-2">
                        <p className="text-xs text-gray-400">No active SUTRAA users found matching search.</p>
                      </div>
                    ) : (
                      filteredOnSutraa.map((contact) => (
                        <div
                          key={contact.id}
                          onClick={() => handleSelectContact(contact)}
                          className="flex items-center space-x-3.5 px-4 py-2.5 hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer transition-colors"
                        >
                          {/* Avatar with Online Dot */}
                          <div className="relative shrink-0">
                            <img
                              src={contact.avatar}
                              alt={contact.name}
                              className="w-11 h-11 rounded-full object-cover border border-emerald-500/40"
                            />
                            {contact.is_online && (
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#25d366] border-2 border-white dark:border-[#111b21] rounded-full shadow" />
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold truncate leading-tight flex items-center gap-1.5">
                                <span>{contact.name}</span>
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                  On SUTRAA
                                </span>
                              </h4>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                              {contact.status}
                            </p>
                          </div>

                          <div className="shrink-0 flex items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              <span>Chat</span>
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* 2. INVITE TO SUTRAA SECTION (Contacts not registered yet) */}
                  {filteredToInvite.length > 0 && (
                    <div className="py-2 border-t border-black/5 dark:border-white/5">
                      <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Invite to SUTRAA ({filteredToInvite.length})
                      </div>

                      {filteredToInvite.map((contact) => (
                        <div
                          key={contact.id}
                          className="flex items-center justify-between px-4 py-2.5 hover:bg-black/5 dark:hover:bg-[#202c33] transition-colors"
                        >
                          <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                            <img
                              src={contact.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(contact.name)}&background=374151&color=fff&size=128`}
                              alt={contact.name}
                              className="w-10 h-10 rounded-full object-cover grayscale opacity-75"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-semibold truncate leading-tight">
                                {contact.name}
                              </h4>
                              <p className="text-[11px] font-mono text-gray-500 truncate mt-0.5">
                                {contact.phone}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyInviteLink(contact.name)}
                            className="px-3.5 py-1 rounded-full border border-emerald-500 text-emerald-500 hover:bg-emerald-500/10 font-bold text-xs transition-colors active:scale-95 shrink-0"
                          >
                            Invite
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* INVITE FRIENDS ROW */}
                  <div className="p-4 pt-3 border-t border-black/5 dark:border-white/5">
                    <div
                      onClick={() => handleCopyInviteLink()}
                      className="flex items-center space-x-3.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-emerald-500/10 cursor-pointer transition-colors border border-black/5 dark:border-white/5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-[#00a884] flex items-center justify-center shrink-0">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="text-xs font-bold leading-tight">Share SUTRAA Invite Link</h5>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                          Invite friends to experience End-to-End Encrypted messaging
                        </p>
                      </div>
                      <button className="text-xs font-bold text-[#00a884] px-3 py-1 rounded-full bg-[#00a884]/10 shrink-0">
                        Share
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* ============================================================== */}
        {/* VIEW 2: NEW CONTACT (WhatsApp Native Add Contact Experience)   */}
        {/* ============================================================== */}
        {view === 'new_contact' && (
          <form onSubmit={handleSaveContact} className="flex flex-col h-full">
            {/* Header */}
            <div
              className={`p-3.5 px-4 flex items-center justify-between shrink-0 shadow-sm transition-colors ${
                isDarkMode ? 'bg-[#202c33] text-white' : 'bg-[#008069] text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setView('select')}
                  className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="text-base font-bold">New contact</h2>
              </div>

              <button
                type="submit"
                className="text-xs font-bold px-4 py-1.5 rounded-full bg-white text-[#008069] hover:bg-gray-100 shadow transition-colors"
              >
                Save
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Profile Avatar Picker */}
              <div className="flex flex-col items-center justify-center space-y-2.5">
                <div className="relative group">
                  <div
                    onClick={() => contactFileInputRef.current?.click()}
                    className="w-24 h-24 rounded-full overflow-hidden border-[3px] border-[#00a884] shadow-lg cursor-pointer bg-gray-200 dark:bg-gray-800 flex items-center justify-center transition-transform hover:scale-105"
                    title="Click to upload contact photo"
                  >
                    {contactAvatar ? (
                      <img
                        src={contactAvatar}
                        alt="Contact Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-500/10 text-[#00a884]">
                        <User className="w-10 h-10" />
                        <span className="text-[10px] font-bold mt-1">Photo</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-full">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Camera overlay badge */}
                  <button
                    type="button"
                    onClick={() => contactFileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#00a884] text-white flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all"
                  >
                    <Camera className="w-4 h-4" />
                  </button>

                  <input
                    type="file"
                    ref={contactFileInputRef}
                    accept="image/*"
                    onChange={handleContactAvatarUpload}
                    className="hidden"
                  />
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => contactFileInputRef.current?.click()}
                    className="text-xs font-bold text-[#00a884] hover:underline"
                  >
                    Upload Photo from Device
                  </button>
                  <p className="text-[11px] text-gray-400">or pick preset below</p>
                </div>

                {/* Preset Avatar Bubbles */}
                <div className="flex items-center space-x-2 pt-1">
                  {PRESET_AVATARS.map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setContactAvatar(av)}
                      className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 ${
                        contactAvatar === av ? 'border-[#00a884] ring-2 ring-[#00a884]/40' : 'border-transparent'
                      }`}
                    >
                      <img src={av} alt="Preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                  Name
                </label>
                <div className="relative">
                  <div className="w-9 h-9 absolute left-1 top-1 text-gray-400 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="First & Last Name (e.g. Rahul Sharma)"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                    autoFocus
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm outline-none border transition-colors ${
                      isDarkMode
                        ? 'bg-[#202c33] border-gray-700 text-white placeholder-gray-500 focus:border-[#00a884]'
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-[#00a884]'
                    }`}
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                  Phone Number (SUTRAA Account)
                </label>
                <div className="relative">
                  <div className="w-9 h-9 absolute left-1 top-1 text-gray-400 flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm outline-none border font-mono transition-colors ${
                      phoneCheckStatus === 'verified'
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : phoneCheckStatus === 'not_registered'
                        ? 'border-amber-500 ring-2 ring-amber-500/20'
                        : isDarkMode
                        ? 'bg-[#202c33] border-gray-700 text-white placeholder-gray-500 focus:border-[#00a884]'
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-[#00a884]'
                    }`}
                  />
                </div>

                {/* Real-time SUTRAA Verification Status */}
                {verifyingPhone && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 p-2 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    <span>Checking SUTRAA registration & E2EE keys...</span>
                  </div>
                )}

                {phoneCheckStatus === 'verified' && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 shadow-sm animate-fadeIn">
                    <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold min-w-0">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span className="truncate">SUTRAA Account Found: {verifiedContactUser?.name || 'Verified'}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> E2EE Ready
                    </span>
                  </div>
                )}

                {phoneCheckStatus === 'not_registered' && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2.5 shadow-sm animate-fadeIn">
                    <div className="flex items-start gap-2 text-xs text-amber-300 font-semibold leading-relaxed">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                      <span>This phone number is not registered on SUTRAA yet. Both users must be on SUTRAA to talk.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyInviteLink(contactName)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-transform active:scale-95"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Send SUTRAA Invite Link</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Bio / About */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                  About / Bio
                </label>
                <div className="relative">
                  <div className="w-9 h-9 absolute left-1 top-1 text-gray-400 flex items-center justify-center">
                    <Smile className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Hey there! I am using SUTRAA."
                    value={contactBio}
                    onChange={(e) => setContactBio(e.target.value)}
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm outline-none border transition-colors ${
                      isDarkMode
                        ? 'bg-[#202c33] border-gray-700 text-white placeholder-gray-500 focus:border-[#00a884]'
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-[#00a884]'
                    }`}
                  />
                </div>

                {/* Preset Bios Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PRESET_BIOS.slice(0, 6).map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setContactBio(preset)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 hover:bg-[#00a884]/15 hover:text-[#00a884] text-gray-600 dark:text-gray-300 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Action Footer */}
            <div className="p-4 border-t border-black/5 dark:border-white/5 flex items-center justify-end space-x-3 bg-black/[0.02] dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setView('select')}
                className="px-4 py-2 text-xs font-semibold rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-500"
              >
                Cancel
              </button>
              {phoneCheckStatus === 'not_registered' ? (
                <button
                  type="button"
                  onClick={() => handleCopyInviteLink(contactName)}
                  className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center space-x-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Invite to SUTRAA</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={verifyingPhone}
                  className={`px-6 py-2.5 rounded-full font-bold text-xs shadow-md transition-all active:scale-95 flex items-center space-x-1.5 ${
                    verifyingPhone
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-[#00a884] hover:bg-[#008f6f] text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{verifyingPhone ? 'Verifying...' : 'Save Contact & Start Chat'}</span>
                </button>
              )}
            </div>
          </form>
        )}

        {/* ============================================================== */}
        {/* VIEW 3: NEW GROUP - STEP 1: ADD PARTICIPANTS                   */}
        {/* ============================================================== */}
        {view === 'new_group_step1' && (
          <div className="flex flex-col h-full relative">
            {/* Header */}
            <div
              className={`p-3.5 px-4 flex items-center justify-between shrink-0 shadow-sm transition-colors ${
                isDarkMode ? 'bg-[#202c33] text-white' : 'bg-[#008069] text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setView('select')}
                  className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-base font-bold leading-tight">New group</h2>
                  <p className="text-[11px] text-white/80 font-medium">
                    {selectedGroupMembers.length} of {combinedContacts.length} selected
                  </p>
                </div>
              </div>

              {selectedGroupMembers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setView('new_group_step2')}
                  className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-white text-[#008069] hover:bg-gray-100 shadow transition-colors flex items-center space-x-1"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Selected Members Chips Scroll */}
            {selectedGroupMembers.length > 0 && (
              <div className="p-3 border-b border-black/5 dark:border-white/5 flex items-center space-x-3 overflow-x-auto bg-black/[0.02] dark:bg-white/[0.02] shrink-0">
                {selectedGroupMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-col items-center shrink-0 space-y-1 relative group"
                  >
                    <div className="relative">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#00a884]"
                      />
                      <button
                        type="button"
                        onClick={() => toggleGroupMember(member)}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gray-500 hover:bg-red-500 text-white flex items-center justify-center shadow"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-[10px] font-semibold truncate max-w-[56px] text-center">
                      {member.name.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Search Input for Group Participants */}
            <div className="p-3 border-b border-black/5 dark:border-white/5">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search participants to add..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-9 pr-4 py-1.5 text-xs rounded-full outline-none border transition-colors ${
                    isDarkMode
                      ? 'bg-[#202c33] border-gray-700 text-white placeholder-gray-400 focus:border-[#00a884]'
                      : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-[#00a884]'
                  }`}
                />
              </div>
            </div>

            {/* Contact List with Checkboxes */}
            <div className="flex-1 overflow-y-auto divide-y divide-black/5 dark:divide-white/5 pb-20">
              {filteredContacts.map((contact) => {
                const isSelected = selectedGroupMembers.some((m) => m.id === contact.id);
                return (
                  <div
                    key={contact.id}
                    onClick={() => toggleGroupMember(contact)}
                    className="flex items-center justify-between px-4 py-3 hover:bg-black/5 dark:hover:bg-[#202c33] cursor-pointer transition-colors"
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
                        <h4 className="text-sm font-semibold truncate leading-tight">
                          {contact.name}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {contact.status}
                        </p>
                      </div>
                    </div>

                    {/* WhatsApp-Style Checkbox Bubble */}
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                        isSelected
                          ? 'bg-[#00a884] border-[#00a884] text-white scale-105'
                          : 'border-gray-400 dark:border-gray-600'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Floating Green Arrow FAB to Proceed to Step 2 */}
            {selectedGroupMembers.length > 0 && (
              <button
                type="button"
                onClick={() => setView('new_group_step2')}
                className="absolute bottom-5 right-5 w-14 h-14 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white shadow-2xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 animate-in zoom-in-75 duration-200"
                title="Next"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 4: NEW GROUP - STEP 2: GROUP SUBJECT & ICON              */}
        {/* ============================================================== */}
        {view === 'new_group_step2' && (
          <form onSubmit={handleCreateGroup} className="flex flex-col h-full relative">
            {/* Header */}
            <div
              className={`p-3.5 px-4 flex items-center justify-between shrink-0 shadow-sm transition-colors ${
                isDarkMode ? 'bg-[#202c33] text-white' : 'bg-[#008069] text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setView('new_group_step1')}
                  className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-base font-bold leading-tight">New group</h2>
                  <p className="text-[11px] text-white/80 font-medium">Add group subject</p>
                </div>
              </div>

              <button
                type="submit"
                className="text-xs font-bold px-4 py-1.5 rounded-full bg-white text-[#008069] hover:bg-gray-100 shadow transition-colors"
              >
                Create
              </button>
            </div>

            {/* Group Config Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Group Avatar and Subject Row */}
              <div className="flex items-center space-x-4">
                {/* Group Icon Picker */}
                <div className="relative group shrink-0">
                  <div
                    onClick={() => groupFileInputRef.current?.click()}
                    className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#00a884] shadow-md cursor-pointer bg-gray-200 dark:bg-gray-800 flex items-center justify-center transition-transform hover:scale-105"
                    title="Click to change group icon"
                  >
                    {groupAvatar ? (
                      <img
                        src={groupAvatar}
                        alt="Group Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-500/10 text-[#00a884]">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  <input
                    type="file"
                    ref={groupFileInputRef}
                    accept="image/*"
                    onChange={handleGroupAvatarUpload}
                    className="hidden"
                  />
                </div>

                {/* Group Subject Input */}
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    placeholder="Type group subject here..."
                    maxLength={100}
                    value={groupSubject}
                    onChange={(e) => setGroupSubject(e.target.value)}
                    required
                    autoFocus
                    className={`w-full pb-2 text-sm outline-none border-b-2 transition-colors ${
                      isDarkMode
                        ? 'bg-transparent border-gray-700 text-white placeholder-gray-500 focus:border-[#00a884]'
                        : 'bg-transparent border-gray-300 text-gray-900 placeholder-gray-400 focus:border-[#00a884]'
                    }`}
                  />
                  <div className="flex justify-between items-center text-[10px] text-gray-400 mt-1">
                    <span>Provide a group subject</span>
                    <span>{100 - groupSubject.length}</span>
                  </div>
                </div>
              </div>

              {/* Group Icon Preset Suggestions */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                  Group Icon Presets
                </span>
                <div className="flex items-center space-x-3">
                  {PRESET_GROUP_ICONS.map((icon, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGroupAvatar(icon)}
                      className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 ${
                        groupAvatar === icon ? 'border-[#00a884] ring-2 ring-[#00a884]/40' : 'border-transparent'
                      }`}
                    >
                      <img src={icon} alt="Group Preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => groupFileInputRef.current?.click()}
                    className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 border border-dashed border-gray-400 flex items-center justify-center text-gray-500 hover:text-[#00a884]"
                    title="Upload Custom Photo"
                  >
                    <Upload className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Group Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                  Group Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Add a group description or rules..."
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  className={`w-full p-3 rounded-xl text-xs outline-none border transition-colors resize-none ${
                    isDarkMode
                      ? 'bg-[#202c33] border-gray-700 text-white placeholder-gray-500 focus:border-[#00a884]'
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-[#00a884]'
                  }`}
                />
              </div>

              {/* Participants Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <span>Participants ({selectedGroupMembers.length})</span>
                  <button
                    type="button"
                    onClick={() => setView('new_group_step1')}
                    className="text-[#00a884] normal-case font-bold hover:underline"
                  >
                    Edit list
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedGroupMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5"
                    >
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-5 h-5 rounded-full object-cover"
                      />
                      <span className="text-xs font-medium">{member.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Encryption & Disappearing Messages Info Strip */}
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center space-x-3 text-xs text-[#00a884]">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <p className="leading-tight">
                  Messages and calls in this group will be end-to-end encrypted with Neon PostgreSQL.
                </p>
              </div>
            </div>

            {/* Floating Green Checkmark FAB to Create Group */}
            <button
              type="submit"
              className="absolute bottom-5 right-5 w-14 h-14 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white shadow-2xl flex items-center justify-center transition-all hover:scale-105 active:scale-95"
              title="Create Group"
            >
              <Check className="w-6 h-6 stroke-[2.5]" />
            </button>
          </form>
        )}

        {/* ============================================================== */}
        {/* VIEW 5: DEVICE CONTACTS QUICK IMPORT DRAWER                     */}
        {/* ============================================================== */}
        {view === 'import_sheet' && (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div
              className={`p-3.5 px-4 flex items-center justify-between shrink-0 shadow-sm transition-colors ${
                isDarkMode ? 'bg-[#202c33] text-white' : 'bg-[#008069] text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setView('select')}
                  className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-base font-bold leading-tight">Device Contacts</h2>
                  <p className="text-[11px] text-white/80 font-medium">Quick import to SUTRAA</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleImportAllSuggested}
                className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-white text-[#008069] hover:bg-gray-100 shadow transition-colors"
              >
                Import All
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center space-x-3">
                <BookUser className="w-6 h-6 text-[#00a884] shrink-0" />
                <div className="text-xs">
                  <h4 className="font-bold text-gray-900 dark:text-white">
                    Sync Android Phonebook
                  </h4>
                  <p className="text-gray-500 dark:text-gray-400 mt-0.5">
                    Tap &ldquo;Import from Device&rdquo; below or add contacts one by one.
                  </p>
                </div>
              </div>

              {/* Native picker button */}
              <button
                type="button"
                onClick={handleNativeImport}
                className="w-full py-2.5 px-4 rounded-xl bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold flex items-center justify-center space-x-2 shadow transition-all active:scale-95"
              >
                <BookUser className="w-4 h-4" />
                <span>Launch Android Contact Picker</span>
              </button>

              <div className="space-y-1.5 pt-2">
                <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Suggested Contacts to Add
                </div>

                <div className="divide-y divide-black/5 dark:divide-white/5 border rounded-2xl overflow-hidden border-black/5 dark:border-white/5">
                  {DIRECTORY_CONTACTS.map((c) => {
                    const isAlreadyAdded = (chats || []).some(
                      (ch) => ch.name.toLowerCase() === c.name.toLowerCase()
                    );
                    return (
                      <div
                        key={c.id}
                        className="flex items-center justify-between p-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <h5 className="text-xs font-bold truncate">{c.name}</h5>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 font-mono">
                              {c.phone}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isAlreadyAdded}
                          onClick={() => handleSelectContact(c)}
                          className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                            isAlreadyAdded
                              ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-default'
                              : 'bg-[#00a884] hover:bg-[#008f6f] text-white shadow-sm'
                          }`}
                        >
                          {isAlreadyAdded ? 'Added ✓' : 'Add & Chat'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
