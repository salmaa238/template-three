import { useEffect, useRef, useState } from 'react';
import { Icon, Icons } from './Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/hooks.js';

/**
 * CheckoutAuthModal
 *
 * Blocking OTP-based authentication overlay shown inline within the cart
 * drawer when `customer_require_login` is ON and the shopper is not signed in.
 * Keeps the cart context intact — no page navigation.
 *
 * Props:
 *   onSuccess()  — called after the customer authenticates; parent should then
 *                  re-trigger the checkout flow.
 *   onClose()    — called when the customer dismisses the modal.
 */
export default function CheckoutAuthModal({ onSuccess, onClose }) {
  const { t } = useT();
  const { verifyOtp } = useAuth();

  const [stage, setStage] = useState('phone'); // 'phone' | 'otp'
  const [phoneCode, setPhoneCode] = useState('+20');
  const [phone, setPhone] = useState('');
  const [digits, setDigits] = useState(['', '', '', '']);
  const [resendTimer, setResendTimer] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const inputRefs = useRef([]);

  // Start the 30-second resend countdown when OTP stage opens.
  useEffect(() => {
    if (stage !== 'otp') return;
    setResendTimer(30);
    inputRefs.current[0]?.focus();
    const id = setInterval(() => setResendTimer((n) => (n > 0 ? n - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [stage]);

  const sendOtp = async (e) => {
    e?.preventDefault();
    if (!phone.trim()) return;
    setError(null);
    setBusy(true);
    try {
      await api.otpSend({ phone: phone.trim(), phone_code: phoneCode });
      setStage('otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDigitChange = (idx, raw) => {
    const cleaned = (raw || '').replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[idx] = '';
      setDigits(next);
      return;
    }
    const next = [...digits];
    let cursor = idx;
    for (const ch of cleaned.split('')) {
      if (cursor >= next.length) break;
      next[cursor++] = ch;
    }
    setDigits(next);
    const focus = Math.min(cursor, next.length - 1);
    inputRefs.current[focus]?.focus();
    if (next[focus]) inputRefs.current[focus]?.select?.();
  };

  const handleDigitKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      e.preventDefault();
      const next = [...digits];
      next[idx - 1] = '';
      setDigits(next);
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < digits.length - 1) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    const next = ['', '', '', ''];
    text.slice(0, 4).split('').forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    const last = Math.min(text.length, 4) - 1;
    inputRefs.current[last]?.focus();
  };

  const verify = async (e) => {
    e?.preventDefault();
    const code = digits.join('');
    if (code.length < 4) return;
    setError(null);
    setBusy(true);
    try {
      await verifyOtp({ phone: phone.trim(), phone_code: phoneCode, code });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    /* Overlay — sits above the drawer (z-50) and the table modal (z-[60]) */
    <div className="absolute inset-0 z-[70] flex items-end justify-center md:items-center">
      <div className="absolute inset-0 bg-ink-900/70" onClick={onClose} />

      <div className="relative w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl md:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-ink-100 px-5 py-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-900">
              {t('cart.authModalTitle', 'Sign in to continue')}
            </h3>
            <p className="mt-0.5 text-sm text-ink-500">
              {t('cart.authModalSub', 'This restaurant requires an account to place orders.')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="ms-3 grid h-9 w-9 flex-shrink-0 place-content-center rounded-full bg-ink-100 text-ink-700 hover:bg-ink-200"
            aria-label={t('common.close')}
          >
            <Icon d={Icons.close} className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-5">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          {stage === 'phone' && (
            <form onSubmit={sendOtp} className="space-y-4">
              <div>
                <label className="label">{t('login.phoneLabel')}</label>
                <div className="flex gap-2">
                  <select
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    className="input !w-24 !px-2"
                  >
                    <option>+20</option>
                    <option>+1</option>
                    <option>+44</option>
                    <option>+61</option>
                    <option>+966</option>
                    <option>+971</option>
                  </select>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    autoComplete="tel"
                    className="input flex-1"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy || !phone.trim()}
                className="btn-primary w-full !py-3 disabled:opacity-60"
              >
                {busy ? '…' : t('login.sendCode')}
              </button>
            </form>
          )}

          {stage === 'otp' && (
            <form onSubmit={verify} className="space-y-4">
              <p className="text-sm text-ink-500">
                {t('login.sentTo')}{' '}
                <span className="font-semibold text-ink-900">
                  {phoneCode} {phone}
                </span>
              </p>
              <div className="flex justify-center gap-2" dir="ltr">
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputRefs.current[i] = el)}
                    value={d}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(i, e)}
                    onPaste={handlePaste}
                    onFocus={(e) => e.target.select()}
                    maxLength={1}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className="h-14 w-12 rounded-xl border border-ink-200 text-center text-2xl font-bold focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                ))}
              </div>
              <button
                type="submit"
                disabled={busy || digits.join('').length < 4}
                className="btn-primary w-full !py-3 disabled:opacity-60"
              >
                {busy ? '…' : t('login.verify')}
              </button>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => { setStage('phone'); setDigits(['', '', '', '']); setError(null); }}
                  className="text-ink-500 hover:text-ink-900"
                >
                  {t('login.useDifferent')}
                </button>
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={() => sendOtp()}
                  className="font-medium text-brand-700 disabled:cursor-not-allowed disabled:text-ink-500 hover:underline"
                >
                  {resendTimer > 0
                    ? `${t('login.resendIn')} ${resendTimer}s`
                    : t('login.resend')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
