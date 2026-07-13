import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { Icon, Icons, GoogleMark, AppleMark } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/hooks.js';

export default function Login() {
  const { t } = useT();
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();

  const [stage, setStage] = useState('form'); // 'form' | 'code'

  const [phoneCode, setPhoneCode] = useState('+20');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState(['', '', '', '']);
  const [resend, setResend] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const codeRefs = useRef([]);

  useEffect(() => {
    if (stage !== 'code') return;
    setResend(30);
    // Auto-focus the first OTP input as soon as the code stage opens.
    codeRefs.current[0]?.focus();
    const id = setInterval(
      () => setResend((s) => (s > 0 ? s - 1 : 0)),
      1000
    );
    return () => clearInterval(id);
  }, [stage]);

  const handleCodeChange = (i, raw) => {
    // Strip non-digits; if a multi-character paste lands in one field, spread
    // it across the remaining fields starting from the current index.
    const digits = (raw || '').replace(/\D/g, '');
    if (!digits) {
      const next = [...code];
      next[i] = '';
      setCode(next);
      return;
    }

    const next = [...code];
    let cursor = i;
    for (const ch of digits.split('')) {
      if (cursor >= next.length) break;
      next[cursor] = ch;
      cursor += 1;
    }
    setCode(next);

    // Move focus to the next empty input (or the last filled one).
    const focusIdx = Math.min(cursor, next.length - 1);
    codeRefs.current[focusIdx]?.focus();
    if (next[focusIdx] !== '') codeRefs.current[focusIdx]?.select?.();
  };

  const handleCodeKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) {
      // Empty box + Backspace → step back into the previous box.
      e.preventDefault();
      const next = [...code];
      next[i - 1] = '';
      setCode(next);
      codeRefs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && i > 0) {
      e.preventDefault();
      codeRefs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowRight' && i < code.length - 1) {
      e.preventDefault();
      codeRefs.current[i + 1]?.focus();
    }
  };

  const handleCodePaste = (e) => {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    const next = ['', '', '', ''];
    text.slice(0, next.length).split('').forEach((ch, idx) => { next[idx] = ch; });
    setCode(next);
    const lastIdx = Math.min(text.length, next.length) - 1;
    codeRefs.current[lastIdx]?.focus();
  };

  const sendCode = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.otpSend({ phone, phone_code: phoneCode });
      setStage('code');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    setError(null);
    try {
      await api.otpSend({ phone, phone_code: phoneCode });
      setResend(30);
    } catch (err) {
      setError(err.message);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await verifyOtp({
        phone,
        phone_code: phoneCode,
        code: code.join(''),
      });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t('login.title')}
      subtitle={t('login.sub')}
      footer={
        <>
          {t('login.noAccount')}{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            {t('login.createOne')}
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {stage === 'form' && (
        <form onSubmit={sendCode} className="space-y-4">
          <div>
            <label className="label">{t('login.phoneLabel')}</label>
            <div className="flex gap-2">
              <select
                className="input !w-28 !px-2"
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value)}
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
                className="input flex-1"
                placeholder="(555) 123-4567"
                autoComplete="tel"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-3 disabled:opacity-60">
            {busy ? '…' : t('login.sendCode')}
          </button>
          <p className="text-center text-xs text-ink-500">
            {t('login.agree')}{' '}
            <Link to="/terms" className="underline">
              {t('footer.terms')}
            </Link>{' '}
            {t('login.and')}{' '}
            <Link to="/privacy" className="underline">
              {t('footer.privacy')}
            </Link>
            .
          </p>
        </form>
      )}

      {stage === 'code' && (
        <form onSubmit={verify} className="space-y-4">
          <div className="text-sm text-ink-500">
            {t('login.sentTo')}{' '}
            <span className="font-semibold text-ink-900">{phoneCode} {phone}</span>
          </div>
          <div className="flex justify-center gap-2" dir="ltr">
            {code.map((c, i) => (
              <input
                key={i}
                ref={(el) => (codeRefs.current[i] = el)}
                value={c}
                onChange={(e) => handleCodeChange(i, e.target.value)}
                onKeyDown={(e) => handleCodeKeyDown(i, e)}
                onPaste={handleCodePaste}
                onFocus={(e) => e.target.select()}
                maxLength={1}
                inputMode="numeric"
                autoComplete="one-time-code"
                className="h-14 w-12 rounded-xl border border-ink-200 text-center text-2xl font-bold focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            ))}
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-3 disabled:opacity-60">
            {busy ? '…' : t('login.verify')}
          </button>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStage('form')}
              className="text-ink-500 hover:text-ink-900"
            >
              {t('login.useDifferent')}
            </button>
            <button
              type="button"
              disabled={resend > 0}
              onClick={resendCode}
              className="font-medium text-brand-700 disabled:cursor-not-allowed disabled:text-ink-500 disabled:no-underline hover:underline"
            >
              {resend > 0
                ? `${t('login.resendIn')} ${resend}s`
                : t('login.resend')}
            </button>
          </div>
        </form>
      )}

      {stage !== 'code' && (
        <>
          <Divider label={t('login.orContinueWith')} />
          <div className="grid grid-cols-2 gap-2">
            <SocialButton onClick={() => navigate('/')}>
              <GoogleMark className="h-5 w-5" /> {t('login.google')}
            </SocialButton>
            <SocialButton onClick={() => navigate('/')}>
              <AppleMark className="h-5 w-5" /> {t('login.apple')}
            </SocialButton>
          </div>
        </>
      )}
    </AuthShell>
  );
}

function Divider({ label }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-ink-500">
      <span className="h-px flex-1 bg-ink-100" />
      {label}
      <span className="h-px flex-1 bg-ink-100" />
    </div>
  );
}

function SocialButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-900 transition hover:border-ink-500 hover:bg-ink-50"
    >
      {children}
    </button>
  );
}
