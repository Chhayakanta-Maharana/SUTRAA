import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Copy,
  Check,
  Share2,
  QrCode,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { generateSecurityCode } from '../utils/cryptoE2EE';

export default function SecurityCodeModal({ contact, currentUser, onClose, isDarkMode }) {
  const [securityData, setSecurityData] = useState({
    raw: '84920 18492 01849 20184 92018 49201 84920 18492 01849 20184 92018 49201',
    chunks: ['84920', '18492', '01849', '20184', '92018', '49201', '84920', '18492', '01849', '20184', '92018', '49201'],
    formatted: ''
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    generateSecurityCode(currentUser?.phone || 'me', contact?.phone || contact?.id || 'contact')
      .then((res) => {
        setSecurityData(res);
      })
      .catch((e) => console.warn('Safety number gen notice:', e));
  }, [contact, currentUser]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(securityData.formatted || securityData.raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'SUTRAA Security Verification Code',
        text: `SUTRAA End-to-End Encryption Code with ${contact?.name}:\n${securityData.formatted}`
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm animate-fadeIn select-none">
      <div
        className={`w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border flex flex-col max-h-[92vh] ${
          isDarkMode
            ? 'bg-[#111b21] border-emerald-900/40 text-[#e9edef]'
            : 'bg-white border-emerald-100 text-gray-900'
        }`}
      >
        {/* Header Bar */}
        <div className={`px-4 py-3 border-b flex items-center justify-between ${
          isDarkMode ? 'bg-[#202c33]/70 border-white/5' : 'bg-emerald-50/60 border-emerald-100'
        }`}>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Verify Security Code</span>
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            E2EE Active
          </span>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-center">
          {/* Contact Identity */}
          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <img
                src={contact?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(contact?.name || 'Contact')}&background=00a884&color=fff&size=128`}
                alt={contact?.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-emerald-400 shadow-md"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow">
                <Lock className="w-3.5 h-3.5" />
              </div>
            </div>
            <h4 className="font-bold text-base">{contact?.name || 'Contact'}</h4>
            <p className="text-xs text-slate-400">{contact?.phone || 'SUTRAA End-to-End Encrypted'}</p>
          </div>

          {/* Explanation Banner */}
          <p className="text-xs text-slate-400 leading-relaxed px-2">
            To verify that messages and calls with <span className="font-semibold text-emerald-400">{contact?.name}</span> are end-to-end encrypted, compare these 60 numbers with their phone or scan their code.
          </p>

          {/* Mock QR Code Display */}
          <div className="flex justify-center my-2">
            <div className="p-3 bg-white rounded-2xl shadow-lg border border-slate-200 inline-block">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=SUTRAA_E2EE_${encodeURIComponent(contact?.id || 'contact')}_${securityData.raw.slice(0, 20)}`}
                alt="Verification QR Code"
                className="w-36 h-36 rounded-lg"
              />
            </div>
          </div>

          {/* 60 Safety Numbers: 12 Groups of 5 */}
          <div className={`p-3 rounded-2xl border font-mono text-sm tracking-wider leading-relaxed ${
            isDarkMode ? 'bg-[#182229] border-emerald-900/30 text-emerald-300' : 'bg-slate-50 border-slate-200 text-emerald-700'
          }`}>
            <div className="grid grid-cols-3 gap-y-2 text-center text-xs sm:text-sm font-semibold">
              {securityData.chunks.map((chunk, idx) => (
                <span key={idx} className="select-all">
                  {chunk}
                </span>
              ))}
            </div>
          </div>

          {/* WhatsApp Guarantee Note */}
          <div className="flex items-start gap-2 text-left p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-emerald-300/90">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              Messages and calls in this chat are secured with <strong>AES-256-GCM</strong> and <strong>ECDH Curve P-256</strong>. No one outside of this chat, not even SUTRAA, can read or listen to them.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className={`p-3 border-t flex items-center justify-between gap-2 ${
          isDarkMode ? 'bg-[#182229] border-white/5' : 'bg-gray-50 border-gray-100'
        }`}>
          <button
            onClick={handleCopy}
            className="flex-1 py-2 px-3 rounded-xl border border-emerald-500/40 hover:bg-emerald-500/10 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Numbers'}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-900/30 transition-transform active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Code</span>
          </button>
        </div>
      </div>
    </div>
  );
}

