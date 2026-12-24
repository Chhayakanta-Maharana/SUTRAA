import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { callerTunePlayer, CALLER_TUNES } from '../utils/callerTunes';
import {
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  ShieldCheck,
  Music2,
  WifiOff
} from 'lucide-react';

export default function CallOverlay() {
  const { activeCall, endCall } = useChat();

  const [callStatus, setCallStatus] = useState('Calling...');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(activeCall?.type === 'video');
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);

  const localVideoRef = useRef(null);
  const streamRef = useRef(null);

  const isContactOnline = Boolean(activeCall?.isOnline);
  const callerTuneId = activeCall?.callerTune || 'romantic_flute';
  const currentTune = CALLER_TUNES.find((t) => t.id === callerTuneId) || CALLER_TUNES[0];

  useEffect(() => {
    // 1. Initial Calling phase
    setCallStatus('Calling...');

    // 2. Transition to Ringing after 1.2s and start playing the contact's caller tune!
    const ringingTimer = setTimeout(() => {
      setCallStatus('Ringing...');
      callerTunePlayer.start(callerTuneId);

      // 3. Online pickup logic:
      // If contact is ONLINE: picks up after ~4.5 seconds of ringing
      if (isContactOnline) {
        const answerTimer = setTimeout(() => {
          callerTunePlayer.stop(); // Stop tune immediately when answered!
          setCallStatus('Connected');
        }, 4500);

        return () => {
          clearTimeout(answerTimer);
          callerTunePlayer.stop();
        };
      } else {
        // If contact is OFFLINE: Rings for 13s, cannot answer, timer never starts!
        const offlineTimer = setTimeout(() => {
          callerTunePlayer.stop();
          setCallStatus('Unavailable • Contact is Offline');
          setTimeout(() => {
            endCall();
          }, 3000);
        }, 13000);

        return () => {
          clearTimeout(offlineTimer);
          callerTunePlayer.stop();
        };
      }
    }, 1200);

    return () => {
      clearTimeout(ringingTimer);
      callerTunePlayer.stop();
    };
  }, [activeCall, isContactOnline, callerTuneId]);

  // Duration Timer: starts strictly ONLY after the call is Connected!
  useEffect(() => {
    let interval;
    if (callStatus === 'Connected') {
      interval = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  // Handle local camera preview if video call is active
  useEffect(() => {
    if (isVideoOn && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          streamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn('Camera permission unavailable:', err.message);
        });
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isVideoOn]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleEnd = () => {
    callerTunePlayer.stop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    endCall();
  };

  if (!activeCall) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0b141a] flex flex-col justify-between p-6 text-white select-none">
      <style>{`
        @keyframes eqWave {
          0%, 100% { height: 4px; }
          50% { height: 16px; }
        }
        .animate-eq-1 { animation: eqWave 0.8s ease-in-out infinite; }
        .animate-eq-2 { animation: eqWave 0.6s ease-in-out infinite 0.2s; }
        .animate-eq-3 { animation: eqWave 0.9s ease-in-out infinite 0.4s; }
      `}</style>

      {/* Top Header */}
      <div className="flex flex-col items-center pt-6 space-y-1.5 z-20">
        <div className="flex items-center space-x-1.5 text-xs text-gray-400 bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-[#25d366]" />
          <span>End-to-end encrypted</span>
        </div>

        <h2 className="text-2xl font-bold mt-2 tracking-tight">{activeCall.contactName}</h2>

        {/* Call Status / Timer */}
        {callStatus === 'Connected' ? (
          <span className="text-sm text-[#25d366] font-semibold tracking-wider font-mono bg-[#25d366]/10 px-3 py-0.5 rounded-full">
            {formatTimer(duration)}
          </span>
        ) : callStatus.includes('Unavailable') ? (
          <span className="text-sm text-amber-400 font-medium flex items-center space-x-1 bg-amber-400/10 px-3 py-1 rounded-full">
            <WifiOff className="w-3.5 h-3.5" />
            <span>{callStatus}</span>
          </span>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <span className="text-sm text-gray-300 font-medium animate-pulse">
              {callStatus}
            </span>

            {/* Caller Tune Indicator Badge during Ringing */}
            {callStatus === 'Ringing...' && (
              <div className="flex items-center space-x-2 bg-[#00a884]/20 border border-[#00a884]/40 text-[#25d366] text-xs px-3.5 py-1.5 rounded-full shadow-lg animate-fadeIn">
                <Music2 className="w-3.5 h-3.5 shrink-0" />
                <span className="font-semibold truncate max-w-[220px]">
                  {currentTune.icon} {currentTune.name}
                </span>
                {/* Animated Equalizer Wave */}
                <div className="flex items-center space-x-0.5 h-4 ml-1">
                  <div className="w-1 bg-[#25d366] rounded-full animate-eq-1" />
                  <div className="w-1 bg-[#25d366] rounded-full animate-eq-2" />
                  <div className="w-1 bg-[#25d366] rounded-full animate-eq-3" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Visual: Video Stream or Avatar */}
      <div className="flex-1 flex items-center justify-center relative my-4">
        {isVideoOn ? (
          <div className="relative w-full h-full max-h-[440px] rounded-3xl overflow-hidden bg-black shadow-2xl flex items-center justify-center border border-white/10">
            {/* Local Video Stream */}
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* Remote contact video simulation or avatar badge */}
            <div className="absolute top-4 right-4 w-28 h-36 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl bg-gray-900">
              <img
                src={activeCall.contactAvatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                alt={activeCall.contactName}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-1 left-1 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] text-white">
                {activeCall.contactName}
              </div>
            </div>

            {callStatus !== 'Connected' && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-2 border-[#00a884] shadow-xl">
                    <img
                      src={activeCall.contactAvatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                      alt={activeCall.contactName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs text-gray-300 font-medium">Connecting video...</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="relative flex items-center justify-center">
            {/* Animated Ring Ripple */}
            {callStatus === 'Ringing...' && (
              <div className="absolute w-48 h-48 rounded-full border-2 border-[#00a884]/40 animate-ping pointer-events-none" />
            )}

            <div className={`w-36 h-36 rounded-full overflow-hidden border-4 shadow-2xl transition-all ${
              callStatus === 'Connected'
                ? 'border-[#25d366] shadow-[#25d366]/30'
                : 'border-[#00a884] animate-pulse'
            }`}>
              <img
                src={activeCall.contactAvatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                alt={activeCall.contactName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col items-center space-y-4 pb-6 z-20">
        <div className="flex items-center justify-center space-x-6">
          {/* Speaker button */}
          <button
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition-colors shadow-lg ${
              isSpeakerOn ? 'bg-white text-gray-900' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            title="Speaker"
          >
            {isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          {/* Video Toggle */}
          <button
            onClick={() => setIsVideoOn(!isVideoOn)}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition-colors shadow-lg ${
              isVideoOn ? 'bg-white text-gray-900' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            title="Toggle Video"
          >
            {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
          </button>

          {/* Mute Toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition-colors shadow-lg ${
              isMuted ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            title="Mute Mic"
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* End Call Button */}
          <button
            onClick={handleEnd}
            className="w-14 h-14 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform"
            title="End Call"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
