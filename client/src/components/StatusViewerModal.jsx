import React, { useState, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { X, Send, Heart, Smile, Check, Eye, Trash2 } from 'lucide-react';

const QUICK_REACTIONS = ['😂', '❤️', '😍', '😮', '😢', '🙏', '👏', '🎉', '💯'];

export default function StatusViewerModal() {
  const {
    activeStory,
    setActiveStory,
    sendMessage,
    chats,
    setActiveChat,
    markStatusAsViewed,
    deleteStatus,
    currentUser
  } = useChat();

  const isMyStatus = activeStory?.user_id === 'me' || activeStory?.user_name === currentUser?.name;

  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  // Mark status as viewed upon opening
  useEffect(() => {
    if (activeStory?.id) {
      markStatusAsViewed(activeStory.id);
      setIsLiked(false);
      setProgress(0);
    }
  }, [activeStory]);

  // Story progress timer with Pause & Hold support
  useEffect(() => {
    if (!activeStory) {
      setProgress(0);
      return;
    }

    // Freeze timer when holding the screen
    if (isPaused) {
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setActiveStory(null);
          return 100;
        }
        return prev + 1.25; // ~6 seconds total
      });
    }, 75);

    return () => clearInterval(interval);
  }, [activeStory, isPaused]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const spawnFloatingEffect = (emoji) => {
    const burst = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + '_' + i + '_' + Math.random(),
      emoji: emoji,
      left: 50 + (Math.random() * 30 - 15),
      size: 26 + Math.random() * 16,
      delay: i * 60
    }));

    setFloatingReactions((prev) => [...prev, ...burst]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((p) => !burst.some((b) => b.id === p.id)));
    }, 1400);
  };

  // Quick Emoji Reaction
  const handleSendReaction = (emoji) => {
    spawnFloatingEffect(emoji);
    triggerToast(`Reacted ${emoji} to ${activeStory.user_name || 'status'}`);

    const matchingChat = chats.find((c) =>
      c.name?.toLowerCase().includes(activeStory.user_name?.toLowerCase())
    );
    if (matchingChat) {
      setActiveChat(matchingChat);
      sendMessage(`Reacted to your status: ${emoji}`);
    }

    setShowReactions(false);
  };

  // Green Heart Like Button
  const handleToggleGreenHeart = () => {
    const nextState = !isLiked;
    setIsLiked(nextState);

    if (nextState) {
      spawnFloatingEffect('💚');
      triggerToast(`Liked ${activeStory.user_name || 'status'} with 💚`);

      const matchingChat = chats.find((c) =>
        c.name?.toLowerCase().includes(activeStory.user_name?.toLowerCase())
      );
      if (matchingChat) {
        setActiveChat(matchingChat);
        sendMessage('💚 Liked your status');
      }
    }
  };

  // Text Reply
  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const matchingChat = chats.find((c) =>
      c.name?.toLowerCase().includes(activeStory.user_name?.toLowerCase())
    );
    if (matchingChat) {
      setActiveChat(matchingChat);
      sendMessage(`Replied to your status: "${replyText.trim()}"`);
    }

    triggerToast(`Reply sent to ${activeStory.user_name || 'contact'}!`);
    setReplyText('');
    setShowReactions(false);
    setTimeout(() => setActiveStory(null), 500);
  };

  if (!activeStory) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between select-none overflow-hidden">
      <style>{`
        @keyframes floatUpFade {
          0% {
            opacity: 1;
            transform: translateY(0) scale(0.7);
          }
          50% {
            opacity: 1;
            transform: translateY(-130px) scale(1.2);
          }
          100% {
            opacity: 0;
            transform: translateY(-260px) scale(1.4);
          }
        }
        .animate-float-up {
          animation: floatUpFade 1.3s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>

      {/* Floating Reactions Emojis / Green Hearts */}
      {floatingReactions.map((item) => (
        <div
          key={item.id}
          className="absolute pointer-events-none z-50 animate-float-up select-none"
          style={{
            bottom: '90px',
            left: `${item.left}%`,
            fontSize: `${item.size}px`,
            animationDelay: `${item.delay}ms`
          }}
        >
          {item.emoji}
        </div>
      ))}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#00a884] text-white px-4 py-2 rounded-full shadow-2xl text-xs font-semibold flex items-center space-x-1.5 animate-bounce">
          <Check className="w-3.5 h-3.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Progress & Header Bar (fades out when holding screen) */}
      <div className={`p-3 z-30 transition-opacity duration-200 ${isPaused ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        {/* Progress bar */}
        <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-75 ease-linear rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Header with Avatar & Contact Info */}
        <div className="flex items-center justify-between mt-3 text-white">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-white/40">
              <img
                src={activeStory.user_avatar || activeStory.media_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                alt={activeStory.user_name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="font-semibold text-sm leading-tight">{activeStory.user_name || 'Contact'}</h4>
              <span className="text-[11px] text-gray-300">Today, 8:40 AM</span>
            </div>
          </div>

          <button
            onClick={() => setActiveStory(null)}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Content Area (TOUCH & HOLD TO PAUSE) */}
      <div
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onPointerCancel={() => setIsPaused(false)}
        onPointerLeave={() => setIsPaused(false)}
        className="flex-1 flex items-center justify-center p-4 relative overflow-hidden cursor-pointer select-none"
      >
        {/* Paused indicator tooltip */}
        {isPaused && (
          <div className="absolute top-4 bg-black/60 backdrop-blur-md text-white text-[11px] font-medium px-3 py-1 rounded-full border border-white/20 z-40 animate-pulse">
            ⏸️ Paused (Release to resume)
          </div>
        )}

        {/* Media or Text Content */}
        {activeStory.media_url ? (
          <img
            src={activeStory.media_url}
            alt={activeStory.caption}
            className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full max-h-[85vh] flex items-center justify-center p-8 text-center text-white text-2xl font-bold bg-gradient-to-br from-[#00a884] to-[#128c7e] rounded-3xl shadow-2xl">
            <p className="max-w-md leading-relaxed">{activeStory.caption}</p>
          </div>
        )}

        {activeStory.media_url && activeStory.caption && (
          <div className="absolute bottom-6 left-4 right-4 text-center">
            <span className="bg-black/75 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl text-sm font-medium shadow-xl inline-block max-w-[90%] break-words">
              {activeStory.caption}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Reply Bar & Reactions Tray (fades out when holding screen) */}
      <div className={`p-3 transition-opacity duration-200 z-30 ${isPaused ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        {isMyStatus ? (
          /* WhatsApp My Status Viewers & Delete Bar */
          <div className="flex items-center justify-between px-4 py-2.5 bg-black/75 backdrop-blur-xl rounded-2xl border border-white/20 text-white shadow-2xl">
            <div className="flex items-center space-x-2 text-xs">
              <Eye className="w-4 h-4 text-[#25d366]" />
              <span className="font-medium">Viewed by 4 contacts (Priya, Aman, Rahul, Sneha)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                deleteStatus(activeStory.id);
                triggerToast('Status deleted');
              }}
              className="p-1.5 text-red-400 hover:text-red-500 hover:bg-white/10 rounded-full transition-colors flex items-center space-x-1"
              title="Delete Status"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-xs">Delete</span>
            </button>
          </div>
        ) : (
          <>
            {/* Quick Reactions Tray */}
            {showReactions && (
              <div className="mb-3 p-2 bg-black/80 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center justify-around shadow-2xl animate-fadeIn">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleSendReaction(emoji)}
                    className="text-2xl hover:scale-130 active:scale-95 transition-transform p-1.5 rounded-xl hover:bg-white/10"
                    title={`React ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {/* Reply & Action Row */}
            <form onSubmit={handleSendReply} className="flex items-center space-x-2">
              {/* Reaction Tray Toggle */}
              <button
                type="button"
                onClick={() => setShowReactions((prev) => !prev)}
                className={`p-2.5 rounded-full transition-colors ${
                  showReactions ? 'bg-[#00a884] text-white shadow-md' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                title="Emoji Reactions"
              >
                <Smile className="w-5 h-5" />
              </button>

              {/* Reply input */}
              <input
                type="text"
                placeholder="Reply to status..."
                value={replyText}
                onFocus={() => setShowReactions(true)}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 bg-white/10 text-white placeholder-gray-400 text-sm px-4 py-2.5 rounded-full border border-white/20 outline-none focus:border-[#00a884] transition-colors"
              />

              {replyText.trim() ? (
                /* Send Button when typing */
                <button
                  type="submit"
                  className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center text-white shrink-0 hover:bg-[#008f6f] active:scale-95 transition-all shadow-lg"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              ) : (
                /* Dedicated Green Heart (💚) Quick Like Button on the side */
                <button
                  type="button"
                  onClick={handleToggleGreenHeart}
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-all active:scale-125 shadow-lg ${
                    isLiked
                      ? 'bg-[#25d366]/25 border-[#25d366] text-[#25d366] scale-110 shadow-[#25d366]/40'
                      : 'bg-white/10 border-white/20 text-[#25d366] hover:bg-white/20'
                  }`}
                  title="Like with Green Heart 💚"
                >
                  <Heart
                    className={`w-5 h-5 transition-all ${
                      isLiked ? 'fill-[#25d366] text-[#25d366]' : 'text-[#25d366]'
                    }`}
                  />
                </button>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
