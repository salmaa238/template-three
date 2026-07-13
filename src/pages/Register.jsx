import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { Icon, Icons, GoogleMark, AppleMark } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function scorePassword(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

export default function Register() {
  const { t } = useT();
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneCode: '+20',
    phone: '',
    password: '',
    confirm: '',
    birthday: '',
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [marketing, setMarketing] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (submitted) {
      const id = setTimeout(() => navigate('/'), 2200);
      return () => clearTimeout(id);
    }
  }, [submitted, navigate]);

  const strength = useMemo(() => scorePassword(form.password), [form.password]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);

    if (form.password.length < 8) {
      setError(t('register.passwordWeak'));
      return;
    }
    if (form.password !== form.confirm) {
      setError(t('register.passwordsNoMatch'));
      return;
    }

    setBusy(true);
    try {
      await register({
        first_name: form.firstName,
        last_name : form.lastName,
        email     : form.email,
        phone     : form.phone,
        phone_code: form.phoneCode,
        password  : form.password,
        birthday  : form.birthday || null,
        marketing : marketing,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (submitted) {
    return (
      <AuthShell title={t('register.welcomeTitle')} subtitle={t('register.welcomeSub')}>
        <div className="flex flex-col items-center py-6">
          <div className="grid h-20 w-20 place-content-center rounded-full bg-emerald-500 text-white shadow-lg">
            <Icon d={Icons.check} className="h-10 w-10" />
          </div>
          <div className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-ink-100">
            <div className="h-full w-full origin-start animate-[grow_2s_ease-out] bg-brand-600" />
          </div>
        </div>
        <style>{`@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }`}</style>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t('register.title')}
      subtitle={t('register.sub')}
      footer={
        <>
          {t('register.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            {t('register.signInLink')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t('register.firstName')}
            icon={Icons.user}
            required
            value={form.firstName}
            onChange={set('firstName')}
            autoComplete="given-name"
          />
          <Field
            label={t('register.lastName')}
            required
            value={form.lastName}
            onChange={set('lastName')}
            autoComplete="family-name"
          />
        </div>

        <Field
          label={t('register.emailLabel')}
          icon={Icons.mail}
          type="email"
          required
          value={form.email}
          onChange={set('email')}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <div>
          <label className="label">{t('register.phoneLabel')}</label>
          <div className="flex gap-2">
            <select
              className="input !w-28 !px-2"
              value={form.phoneCode}
              onChange={set('phoneCode')}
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
              value={form.phone}
              onChange={set('phone')}
              className="input flex-1"
              placeholder="(555) 123-4567"
              autoComplete="tel"
            />
          </div>
        </div>

        <div>
          <Field
            label={t('register.passwordLabel')}
            icon={Icons.lock}
            type={showPw ? 'text' : 'password'}
            required
            value={form.password}
            onChange={set('password')}
            placeholder={t('login.passwordPlaceholder')}
            autoComplete="new-password"
            suffix={
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="text-ink-500 hover:text-ink-900"
                aria-label={showPw ? t('login.hidePassword') : t('login.showPassword')}
              >
                <Icon d={showPw ? Icons.eyeOff : Icons.eye} className="h-4 w-4" />
              </button>
            }
          />
          {form.password && (
            <PasswordStrength score={strength} t={t} />
          )}
          <p className="mt-1.5 text-[11px] text-ink-500">
            {t('register.passwordHint')}
          </p>
        </div>

        <Field
          label={t('register.confirmPassword')}
          icon={Icons.lock}
          type={showConfirm ? 'text' : 'password'}
          required
          value={form.confirm}
          onChange={set('confirm')}
          autoComplete="new-password"
          suffix={
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="text-ink-500 hover:text-ink-900"
              aria-label={showConfirm ? t('login.hidePassword') : t('login.showPassword')}
            >
              <Icon d={showConfirm ? Icons.eyeOff : Icons.eye} className="h-4 w-4" />
            </button>
          }
        />

        <Field
          label={t('register.birthdayLabel')}
          icon={Icons.calendar}
          type="date"
          value={form.birthday}
          onChange={set('birthday')}
        />

        <div className="space-y-2">
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              required
              className="mt-0.5 h-4 w-4 rounded text-brand-600 focus:ring-brand-400"
            />
            <span className="text-ink-700">
              {t('register.agreeTerms')}{' '}
              <Link to="/terms" className="text-brand-700 underline">
                {t('footer.terms')}
              </Link>{' '}
              {t('register.and')}{' '}
              <Link to="/privacy" className="text-brand-700 underline">
                {t('footer.privacy')}
              </Link>
              .
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded text-brand-600 focus:ring-brand-400"
            />
            <span className="text-ink-700">{t('register.marketingOptIn')}</span>
          </label>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!acceptTerms || busy}
          className="btn-primary w-full !py-3 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? '…' : t('register.createAccount')}
        </button>
      </form>

      <Divider label={t('register.orSignUpWith')} />
      <div className="grid grid-cols-2 gap-2">
        <SocialButton onClick={() => navigate('/')}>
          <GoogleMark className="h-5 w-5" /> {t('login.google')}
        </SocialButton>
        <SocialButton onClick={() => navigate('/')}>
          <AppleMark className="h-5 w-5" /> {t('login.apple')}
        </SocialButton>
      </div>
    </AuthShell>
  );
}

function Field({ label, icon, suffix, ...inputProps }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        {icon && (
          <Icon
            d={icon}
            className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
          />
        )}
        <input
          {...inputProps}
          className={`input ${icon ? 'ps-10' : ''} ${suffix ? 'pe-10' : ''}`}
        />
        {suffix && (
          <div className="absolute end-3 top-1/2 -translate-y-1/2">
            {suffix}
          </div>
        )}
      </div>
    </div>
  );
}

function PasswordStrength({ score, t }) {
  const labels = [
    t('register.weak'),
    t('register.weak'),
    t('register.fair'),
    t('register.strong'),
    t('register.veryStrong'),
  ];
  const colors = [
    'bg-red-500',
    'bg-red-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-emerald-600',
  ];
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition ${
              i < score ? colors[score] : 'bg-ink-100'
            }`}
          />
        ))}
      </div>
      <div className="mt-1 text-[11px] text-ink-500">
        {t('register.strength')}: <span className="font-medium">{labels[score]}</span>
      </div>
    </div>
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
