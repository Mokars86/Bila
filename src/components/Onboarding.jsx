import React, { useState } from 'react';
import {
  ChevronDown,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  ShieldCheck,
  Wifi,
  Camera,
} from 'lucide-react';
import { BilaLogo } from './Common';

const COUNTRIES = [
  { code: '+233', name: 'Ghana', flag: '🇬🇭', placeholder: '24 551 4821' },
  { code: '+234', name: 'Nigeria', flag: '🇳🇬', placeholder: '803 442 1900' },
  { code: '+250', name: 'Rwanda', flag: '🇷🇼', placeholder: '788 123 456' },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState('splash'); // 'splash' | 'phone' | 'otp' | 'profile'
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [showCountryMenu, setShowCountryMenu] = useState(false);
  const [phone, setPhone] = useState('24 412 4821');
  const [otp, setOtp] = useState(['4', '8', '2', '1']);
  const [name, setName] = useState('Ama Serwaa');
  const [linkMomo, setLinkMomo] = useState(true);
  const [selectedRail, setSelectedRail] = useState('MTN MoMo');
  const [pin, setPin] = useState('1234');

  // 1. Splash Screen
  if (step === 'splash') {
    return (
      <div className="relative h-full overflow-y-auto flex flex-col items-center justify-between bg-gradient-to-b from-white via-white to-[#F0FDFA]/50 px-5 sm:px-6 py-8 sm:py-12 animate-fade-in">
        <div />
        <div className="relative flex flex-col items-center text-center my-4">
          <div className="pointer-events-none absolute -top-6 w-48 h-48 rounded-full bg-[#10B981]/10 blur-2xl" />
          <BilaLogo size="lg" animate />
          <h1 className="mt-4 sm:mt-5 font-display text-3xl font-extrabold tracking-tight text-[#111827]">
            Bila
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            Chat, trade &amp; pay with verified trust
          </p>
          <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-gray-200 shadow-2xs text-xs font-medium text-[#4B5563]">
            <Wifi size={14} className="text-[#10B981]" />
            <span>Offline-ready • Low-data mode</span>
          </div>
        </div>

        <div className="w-full pt-4">
          <button
            type="button"
            onClick={() => setStep('phone')}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-105 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md shadow-[#0F766E]/25 transition active:scale-[0.99] cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // 2. Phone Number Login (and quick OTP confirmation)
  if (step === 'phone' || step === 'otp') {
    return (
      <div className="h-full overflow-y-auto flex flex-col bg-white px-5 sm:px-6 pt-6 sm:pt-10 pb-6 sm:pb-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <BilaLogo />
          <span className="text-xs font-medium text-[#6B7280]">Step 1 of 2</span>
        </div>

        <div className="mt-8">
          <h2 className="font-display text-2xl font-bold text-[#111827]">
            {step === 'phone' ? 'Enter your phone number' : 'Enter 4-digit code'}
          </h2>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            {step === 'phone'
              ? 'We use your number to verify your account and match your Mobile Money name.'
              : `Sent via SMS to ${country.code} ${phone}`}
          </p>
        </div>

        {step === 'phone' ? (
          <div className="mt-7 space-y-4">
            <div className="relative">
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Mobile Number
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCountryMenu((v) => !v)}
                  className="min-h-[48px] px-3 rounded-xl border border-gray-300 bg-[#F8F9FA] flex items-center gap-1.5 text-sm font-semibold text-[#111827] hover:bg-gray-100 cursor-pointer shrink-0"
                >
                  <span>{country.flag}</span>
                  <span>{country.code}</span>
                  <ChevronDown size={15} className="text-gray-500" />
                </button>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={country.placeholder}
                  className="min-h-[48px] w-full px-3.5 rounded-xl border border-gray-300 bg-white text-base font-medium text-[#111827] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>

              {showCountryMenu && (
                <div className="absolute left-0 top-[76px] z-20 w-56 bg-white border border-gray-200 rounded-xl shadow-lg py-1">
                  {COUNTRIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCountry(c);
                        setShowCountryMenu(false);
                      }}
                      className="w-full min-h-[44px] px-3.5 flex items-center justify-between text-sm hover:bg-[#F8F9FA] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#111827]">
                        <span>{c.flag}</span>
                        <span>{c.name}</span>
                      </span>
                      <span className="text-xs font-semibold text-gray-500">{c.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/20 flex items-start gap-2.5 text-xs text-[#115E59]">
              <ShieldCheck size={16} className="shrink-0 mt-0.5 text-[#0F766E]" />
              <span>
                Your number is never shared publicly without your permission. Standard SMS rates do not apply.
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between gap-2.5 sm:gap-3">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const next = [...otp];
                    next[i] = e.target.value;
                    setOtp(next);
                  }}
                  className="flex-1 min-w-0 max-w-[64px] h-14 text-center text-2xl font-bold rounded-xl border border-gray-300 bg-[#F8F9FA] text-[#111827] focus:outline-none focus:border-[#0F766E] focus:bg-white focus:ring-2 focus:ring-[#0F766E]/20"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Change phone number
            </button>
          </div>
        )}

        <div className="mt-auto">
          <button
            type="button"
            onClick={() => (step === 'phone' ? setStep('otp') : setStep('profile'))}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <span>{step === 'phone' ? 'Send OTP' : 'Verify & Continue'}</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // 3. Profile & Default Wallet Setup
  return (
    <div className="h-full overflow-y-auto flex flex-col bg-white px-5 sm:px-6 pt-6 sm:pt-10 pb-6 sm:pb-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <BilaLogo />
        <span className="text-xs font-medium text-[#6B7280]">Step 2 of 2</span>
      </div>

      <div className="mt-7">
        <h2 className="font-display text-2xl font-bold text-[#111827]">
          Set up your profile
        </h2>
        <p className="mt-1 text-sm text-[#4B5563]">
          Add your name and optionally link your primary Mobile Money wallet.
        </p>
      </div>

      {/* Avatar + Name */}
      <div className="mt-6 flex items-center gap-4">
        <button
          type="button"
          className="w-16 h-16 rounded-full bg-[#F0FDFA] border-2 border-dashed border-[#0F766E]/40 flex flex-col items-center justify-center text-[#0F766E] shrink-0 cursor-pointer hover:bg-[#CCFBF1]/50"
          title="Add optional photo"
        >
          <Camera size={20} />
          <span className="text-[10px] font-semibold mt-0.5">Photo</span>
        </button>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-[#374151] mb-1">
            Display Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full or shop name"
            className="min-h-[48px] w-full px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
          />
        </div>
      </div>

      {/* Quick Toggle to Link Primary MoMo */}
      <div className="mt-6 p-4 rounded-2xl bg-[#F8F9FA] border border-gray-200">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
              <Smartphone size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                Receive via Mobile Money
              </p>
              <p className="text-xs text-[#6B7280]">
                Link {country.code} {phone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLinkMomo((v) => !v)}
            className={`w-12 h-7 rounded-full transition-colors p-0.5 cursor-pointer ${
              linkMomo ? 'bg-[#0F766E]' : 'bg-gray-300'
            }`}
            aria-label="Toggle Mobile Money link"
          >
            <div
              className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                linkMomo ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {linkMomo && (
          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs font-semibold text-[#374151] mb-2">
              Select Primary Network
            </p>
            <div className="grid grid-cols-2 gap-2">
              {['MTN MoMo', 'Telecel Cash', 'AT Money', 'Sao Pay'].map((rail) => (
                <button
                  key={rail}
                  type="button"
                  onClick={() => setSelectedRail(rail)}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border flex items-center justify-between cursor-pointer transition ${
                    selectedRail === rail
                      ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                      : 'bg-white border-gray-200 text-[#374151]'
                  }`}
                >
                  <span>{rail}</span>
                  {selectedRail === rail && <CheckCircle2 size={14} />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Set 4-Digit Security PIN */}
      <div className="mt-4 p-4 rounded-2xl bg-[#F8F9FA] border border-gray-200">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div>
            <p className="text-sm font-semibold text-[#111827]">
              Set 4-Digit Security PIN
            </p>
            <p className="text-[11px] text-[#6B7280]">
              Protects Pay Hub (can be changed anytime in Profile)
            </p>
          </div>
        </div>
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          placeholder="••••"
          className="w-full min-h-[46px] px-4 rounded-xl border border-gray-300 bg-white text-center text-lg font-extrabold tracking-[0.5em] text-[#111827] focus:outline-none focus:border-[#0F766E]"
        />
      </div>

      <p className="mt-3 text-center text-xs text-[#6B7280]">
        You can add more payout wallets later in Profile.
      </p>

      <div className="mt-auto space-y-2.5 pt-4">
        <button
          type="button"
          onClick={() =>
            onComplete({
              name: name.trim() || 'Ama Serwaa',
              phone: `${country.code} ${phone}`,
              primaryRail: linkMomo ? selectedRail : null,
              pin: pin.length === 4 ? pin : '1234',
            })
          }
          className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
        >
          <span>Get Started</span>
          <ArrowRight size={18} />
        </button>
        <button
          type="button"
          onClick={() =>
            onComplete({
              name: name.trim() || 'Ama Serwaa',
              phone: `${country.code} ${phone}`,
              primaryRail: null,
              pin: pin.length === 4 ? pin : '1234',
            })
          }
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-[#6B7280] hover:text-[#111827] cursor-pointer"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
