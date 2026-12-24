import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Shield, ArrowRight, Check, Phone, Camera, Sparkles, RefreshCw, UserCheck, Trash2, Search, X, ChevronDown } from 'lucide-react';

const COUNTRIES = [
  { name: 'India', code: '+91', flag: '🇮🇳' },
  { name: 'United States', code: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'United Arab Emirates', code: '+971', flag: '🇦🇪' },
  { name: 'Canada', code: '+1', flag: '🇨🇦' },
  { name: 'Australia', code: '+61', flag: '🇦🇺' },
  { name: 'Germany', code: '+49', flag: '🇩🇪' },
  { name: 'France', code: '+33', flag: '🇫🇷' },
  { name: 'Saudi Arabia', code: '+966', flag: '🇸🇦' },
  { name: 'Singapore', code: '+65', flag: '🇸🇬' },
  { name: 'Bangladesh', code: '+880', flag: '🇧🇩' },
  { name: 'Pakistan', code: '+92', flag: '🇵🇰' },
  { name: 'Nepal', code: '+977', flag: '🇳🇵' },
  { name: 'Sri Lanka', code: '+94', flag: '🇱🇰' },
  { name: 'Indonesia', code: '+62', flag: '🇮🇩' },
  { name: 'Malaysia', code: '+60', flag: '🇲🇾' },
  { name: 'South Africa', code: '+27', flag: '🇿🇦' },
  { name: 'Nigeria', code: '+234', flag: '🇳🇬' },
  { name: 'Brazil', code: '+55', flag: '🇧🇷' },
  { name: 'Japan', code: '+81', flag: '🇯🇵' },
  { name: 'China', code: '+86', flag: '🇨🇳' },
  { name: 'Russia', code: '+7', flag: '🇷🇺' },
  { name: 'Italy', code: '+39', flag: '🇮🇹' },
  { name: 'Spain', code: '+34', flag: '🇪🇸' },
  { name: 'Netherlands', code: '+31', flag: '🇳🇱' },
  { name: 'Switzerland', code: '+41', flag: '🇨🇭' },
  { name: 'Sweden', code: '+46', flag: '🇸🇪' },
  { name: 'New Zealand', code: '+64', flag: '🇳🇿' },
  { name: 'Qatar', code: '+974', flag: '🇶🇦' },
  { name: 'Kuwait', code: '+965', flag: '🇰🇼' },
  { name: 'Oman', code: '+968', flag: '🇴🇲' },
  { name: 'Bahrain', code: '+973', flag: '🇧🇭' },
  { name: 'Turkey', code: '+90', flag: '🇹🇷' },
  { name: 'Egypt', code: '+20', flag: '🇪🇬' },
  { name: 'Kenya', code: '+254', flag: '🇰🇪' },
  { name: 'Mexico', code: '+52', flag: '🇲🇽' },
  { name: 'Argentina', code: '+54', flag: '🇦🇷' },
  { name: 'Thailand', code: '+66', flag: '🇹🇭' },
  { name: 'Vietnam', code: '+84', flag: '🇻🇳' },
  { name: 'Philippines', code: '+63', flag: '🇵🇭' },
  { name: 'South Korea', code: '+82', flag: '🇰🇷' }
];

export default function AuthScreen() {
  const { loginUser, isDarkMode } = useChat();

  const [rememberedUser, setRememberedUser] = useState(() => {
    const saved = localStorage.getItem('sutraa_remembered_user') || localStorage.getItem('sutraa_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('sutraa_remembered_user') || localStorage.getItem('sutraa_user');
    return saved ? 'quick_login' : 'welcome';
  });

  const [countryCode, setCountryCode] = useState('+91');
  const [countryName, setCountryName] = useState('India');
  const [countryFlag, setCountryFlag] = useState('🇮🇳');
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [phoneNumber, setPhoneNumber] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('Hey there! I am using SUTRAA.');
  const [avatar, setAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');

  const phoneInputRef = useRef(null);

  // OTP Timer countdown
  useEffect(() => {
    let timer;
    if (step === 'otp' && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendTimer]);

  const handleQuickLogin = () => {
    if (rememberedUser) {
      loginUser(rememberedUser);
    }
  };

  const handleForgetAccount = () => {
    localStorage.removeItem('sutraa_remembered_user');
    setRememberedUser(null);
    setStep('welcome');
  };

  // Select Country from list
  const handleSelectCountry = (country) => {
    setCountryName(country.name);
    setCountryCode(country.code);
    setCountryFlag(country.flag);
    setShowCountryModal(false);
    setCountrySearch('');
    setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 150);
  };

  // When manually typing dial code, auto-update Country Name
  const handleCountryCodeChange = (e) => {
    let val = e.target.value;
    if (!val.startsWith('+')) {
      val = '+' + val.replace(/\D/g, '');
    }
    setCountryCode(val);

    const match = COUNTRIES.find((c) => c.code === val);
    if (match) {
      setCountryName(match.name);
      setCountryFlag(match.flag);
    }
  };

  const filteredCountries = COUNTRIES.filter((c) => {
    if (!countrySearch.trim()) return true;
    const q = countrySearch.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.code.includes(q);
  });

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    if (!phoneNumber.trim() || phoneNumber.replace(/\D/g, '').length < 6) {
      alert('Please enter a valid phone number');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleProceedToOtp = () => {
    setShowConfirmModal(false);
    setStep('otp');
    setResendTimer(30);
    // Auto-fill demo OTP after 1.2 seconds
    setTimeout(() => {
      setOtp(['1', '2', '3', '4', '5', '6']);
    }, 1200);
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStep('profile');
    }, 1000);
  };

  const handleFinishProfile = (e) => {
    e.preventDefault();
    const finalName = name.trim() || 'User';
    loginUser({
      name: finalName,
      phone: `${countryCode} ${phoneNumber}`,
      avatar: avatar,
      status_bio: bio
    });
  };

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
  ];

  return (
    <div className={`w-full h-full flex flex-col justify-between p-6 select-none transition-colors relative overflow-hidden ${
      isDarkMode ? 'bg-[#111b21] text-[#e9edef]' : 'bg-white text-gray-900'
    }`}>
      {/* Country Selection Modal / Bottom Sheet */}
      {showCountryModal && (
        <div className="absolute inset-0 z-50 flex flex-col bg-white dark:bg-[#111b21] text-gray-900 dark:text-white">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h3 className="text-lg font-bold">Choose a country</h3>
            <button
              onClick={() => setShowCountryModal(false)}
              className="p-1 rounded-full text-gray-500 hover:text-black dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="p-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#202c33] text-sm">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search country or dial code..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                autoFocus
                className="w-full bg-transparent outline-none text-sm placeholder-gray-400"
              />
              {countrySearch && (
                <button onClick={() => setCountrySearch('')}>
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>
          </div>

          {/* Countries List */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
            {filteredCountries.map((c) => {
              const isSelected = c.name === countryName;
              return (
                <div
                  key={c.name}
                  onClick={() => handleSelectCountry(c)}
                  className={`flex items-center justify-between px-5 py-3.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#00a884]/10 font-bold text-[#00a884]'
                      : 'hover:bg-gray-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-3.5">
                    <span className="text-2xl">{c.flag}</span>
                    <span className="text-sm font-medium">{c.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-[#00a884]">{c.code}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#00a884]" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 0: 1-Tap Quick Re-Login */}
      {step === 'quick_login' && rememberedUser && (
        <div className="flex-1 flex flex-col justify-between py-6 text-center max-w-sm mx-auto w-full">
          <div className="pt-4">
            <img
              src="/sutraa-icon.png"
              alt="SUTRAA"
              className="w-16 h-16 rounded-2xl mx-auto mb-3 shadow-lg shadow-emerald-500/20 object-contain"
            />
            <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
            <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              SUTRAA remembered your profile
            </p>
          </div>

          {/* Account Profile Card */}
          <div className={`p-6 rounded-3xl border shadow-xl my-6 transition-all ${
            isDarkMode ? 'bg-[#202c33] border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-3 border-[#00a884] mx-auto mb-3 shadow-md">
              <img
                src={rememberedUser.avatar}
                alt={rememberedUser.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="text-xl font-bold">{rememberedUser.name}</h2>
            <p className={`text-xs font-medium mt-0.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {rememberedUser.phone || '+91 98765 43210'}
            </p>
            <div className="mt-3 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#00a884]/15 text-[#00a884] text-xs font-semibold">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Saved Account</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleQuickLogin}
              className="w-full py-3.5 px-4 bg-[#00a884] hover:bg-[#008f6f] active:scale-[0.98] text-white font-bold text-sm rounded-full shadow-lg transition-all flex items-center justify-center space-x-2"
            >
              <span>Continue as {rememberedUser.name}</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <div className="flex items-center justify-center space-x-4 pt-1">
              <button
                onClick={() => setStep('phone')}
                className={`text-xs font-semibold hover:text-[#00a884] transition-colors ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                Use another account
              </button>
              <span className="text-gray-500 text-xs">•</span>
              <button
                onClick={handleForgetAccount}
                className="text-xs text-red-400 hover:text-red-500 font-semibold transition-colors"
              >
                Forget device
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Welcome Screen */}
      {step === 'welcome' && (
        <div className="flex-1 flex flex-col justify-between py-8 text-center max-w-sm mx-auto w-full">
          <div className="pt-8">
            <h1 className="text-2xl font-bold tracking-tight mb-2">Welcome to SUTRAA</h1>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Simple. Reliable. Private.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center my-8">
            <div className="relative group">
              <div className="absolute -inset-4 bg-emerald-500/20 rounded-3xl blur-xl transition-all"></div>
              <img
                src="/sutraa-icon.png"
                alt="SUTRAA"
                className="relative w-28 h-28 rounded-3xl shadow-2xl object-contain drop-shadow-[0_12px_24px_rgba(0,168,132,0.35)]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <p className={`text-xs leading-relaxed px-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Read our <span className="text-[#00a884] font-medium">Privacy Policy</span>. Tap "Agree and continue" to accept the <span className="text-[#00a884] font-medium">Terms of Service</span>.
            </p>
            <button
              onClick={() => setStep('phone')}
              className="w-full py-3.5 px-4 bg-[#00a884] hover:bg-[#008f6f] active:scale-[0.98] text-white font-bold text-sm rounded-full shadow-lg transition-all"
            >
              Agree and continue
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Phone Number Input (With Dynamic Country Dropdown) */}
      {step === 'phone' && (
        <div className="flex-1 flex flex-col justify-between py-6 max-w-sm mx-auto w-full">
          <div>
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold">Enter your phone number</h2>
              <p className={`text-xs mt-1 px-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                SUTRAA will need to verify your phone number. Carrier SMS charges may apply.
              </p>
            </div>

            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              {/* Interactive Country Selection Dropdown */}
              <div
                onClick={() => setShowCountryModal(true)}
                className={`border-b-2 border-[#00a884] py-2 flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 px-1 rounded transition-colors ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <span className="text-lg">{countryFlag}</span>
                  <span className="text-sm font-semibold">{countryName}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#00a884]" />
              </div>

              {/* Dynamic Country Code & Phone Number Input */}
              <div className="flex space-x-3 items-center">
                <div className="w-20 border-b-2 border-[#00a884] py-1.5">
                  <input
                    type="text"
                    value={countryCode}
                    onChange={handleCountryCodeChange}
                    className="w-full bg-transparent text-sm font-bold text-center outline-none text-[#00a884]"
                    placeholder="+91"
                  />
                </div>
                <div className="flex-1 border-b-2 border-[#00a884] py-1.5">
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    placeholder="Phone number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    autoFocus
                    className="w-full bg-transparent text-sm font-medium outline-none tracking-wider"
                  />
                </div>
              </div>
            </form>
          </div>

          <div className="pt-6">
            <button
              onClick={handlePhoneSubmit}
              disabled={!phoneNumber.trim()}
              className={`w-full py-3.5 px-4 font-bold text-sm rounded-full shadow-md transition-all ${
                phoneNumber.trim()
                  ? 'bg-[#00a884] hover:bg-[#008f6f] text-white active:scale-[0.98]'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-xs rounded-2xl p-5 shadow-2xl ${
            isDarkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'
          }`}>
            <p className="text-sm font-medium mb-1">Is this the correct number?</p>
            <p className="text-base font-bold text-[#00a884] tracking-wide my-2">
              {countryCode} {phoneNumber}
            </p>
            <div className="flex justify-end space-x-4 pt-3 text-sm font-semibold">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-gray-400 hover:text-gray-200"
              >
                Edit
              </button>
              <button
                onClick={handleProceedToOtp}
                className="text-[#00a884] hover:text-[#25d366]"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: 6-Digit OTP Verification */}
      {step === 'otp' && (
        <div className="flex-1 flex flex-col justify-between py-6 max-w-sm mx-auto w-full">
          <div>
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold">Verifying your number</h2>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Waiting to detect SMS sent to <span className="font-semibold">{countryCode} {phoneNumber}</span>.
              </p>
              <button
                onClick={() => setStep('phone')}
                className="text-xs text-[#00a884] font-medium mt-1 hover:underline"
              >
                Wrong number?
              </button>
            </div>

            {/* 6 Digit Inputs */}
            <div className="flex justify-center space-x-2 my-6">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className={`w-11 h-12 text-center text-xl font-bold rounded-lg border-2 outline-none transition-all ${
                    digit
                      ? 'border-[#00a884] text-[#00a884]'
                      : isDarkMode
                      ? 'border-gray-700 bg-[#182229] text-white focus:border-[#00a884]'
                      : 'border-gray-300 bg-gray-50 text-gray-900 focus:border-[#00a884]'
                  }`}
                />
              ))}
            </div>

            <div className="text-center text-xs text-gray-400 mt-4">
              {resendTimer > 0 ? (
                <p>Resend code in <span className="font-semibold text-gray-300">00:{resendTimer < 10 ? `0${resendTimer}` : resendTimer}</span></p>
              ) : (
                <button
                  onClick={() => setResendTimer(30)}
                  className="text-[#00a884] font-semibold hover:underline"
                >
                  Resend SMS
                </button>
              )}
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={handleVerifyOtp}
              disabled={otp.some((d) => !d) || isVerifying}
              className={`w-full py-3.5 px-4 font-bold text-sm rounded-full shadow-md flex items-center justify-center space-x-2 transition-all ${
                !otp.some((d) => !d) && !isVerifying
                  ? 'bg-[#00a884] hover:bg-[#008f6f] text-white'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Profile Setup */}
      {step === 'profile' && (
        <div className="flex-1 flex flex-col justify-between py-6 max-w-sm mx-auto w-full">
          <div>
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold">Profile info</h2>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Please provide your name and an optional profile photo
              </p>
            </div>

            {/* Avatar Selector */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-3">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#00a884] shadow-md">
                  <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <div className="absolute bottom-0 right-0 w-8 h-8 bg-[#00a884] text-white rounded-full flex items-center justify-center shadow">
                  <Camera className="w-4 h-4" />
                </div>
              </div>

              {/* Sample avatar options */}
              <div className="flex space-x-2">
                {sampleAvatars.map((av, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(av)}
                    className={`w-8 h-8 rounded-full overflow-hidden border-2 ${
                      avatar === av ? 'border-[#00a884] scale-110' : 'border-transparent'
                    }`}
                  >
                    <img src={av} alt="sample" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Name & Bio Input */}
            <form onSubmit={handleFinishProfile} className="space-y-4">
              <div className="border-b-2 border-[#00a884] py-1.5">
                <input
                  type="text"
                  placeholder="Type your name here"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                  className="w-full bg-transparent text-sm font-semibold outline-none"
                />
              </div>

              <div className={`border-b py-1.5 ${isDarkMode ? 'border-gray-700' : 'border-gray-300'}`}>
                <input
                  type="text"
                  placeholder="About / Status"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-transparent text-xs text-gray-500 outline-none"
                />
              </div>
            </form>
          </div>

          <div className="pt-6">
            <button
              onClick={handleFinishProfile}
              className="w-full py-3.5 px-4 bg-[#00a884] hover:bg-[#008f6f] active:scale-[0.98] text-white font-bold text-sm rounded-full shadow-lg transition-all"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
