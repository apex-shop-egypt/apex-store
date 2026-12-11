import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmailSpamNotice } from '@/components/common/EmailSpamNotice';
import { useAuthPreview } from '@/contexts/AuthPreviewContext';

export function AuthPage({ mode }: { mode: 'login' | 'register' | 'reset-password' }) {
  const { login, register, resetPassword, isLiveFirebase } = useAuthPreview();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        navigate('/account');
        return;
      }
      if (mode === 'register') {
        await register(name || 'عميل APEX', email, password);
        setStatusMessage(
          isLiveFirebase
            ? 'تم إنشاء حسابك وإرسال رسالة التفعيل إلى بريدك الإلكتروني. يرجى فتح البريد والضغط على رابط التفعيل قبل إتمام أي طلب.'
            : 'تم إنشاء الحساب التجريبي وإرسال رسالة التفعيل الافتراضية — يجب تفعيل البريد قبل تقديم أي طلب.',
        );
        return;
      }
      await resetPassword(email);
      setStatusMessage(
        isLiveFirebase
          ? 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني إن كان مسجلاً لدينا.'
          : 'تم إرسال رابط استعادة كلمة المرور (معاينة واجهة — يرتبط بـ Firebase عند إدخال المفاتيح).',
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'حدث خطأ أثناء العملية. حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-32 pb-20">
      <div className="rounded-[24px] border border-border-hairline bg-white p-7 space-y-5 shadow-sm">
        <div>
          <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
            {mode === 'login' ? 'LOGIN' : mode === 'register' ? 'REGISTER' : 'RESET PASSWORD'}
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-ink-primary">
            {mode === 'login'
              ? 'تسجيل الدخول'
              : mode === 'register'
                ? 'إنشاء حساب عميل جديد'
                : 'استعادة كلمة المرور'}
          </h1>
        </div>

        <form onSubmit={(ev) => void handleSubmit(ev)} className="space-y-4 text-xs sm:text-sm">
          {mode === 'register' ? (
            <div>
              <label className="mb-1 block text-xs text-ink-secondary">الاسم الكامل</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5"
              />
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs text-ink-secondary">البريد الإلكتروني</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5 text-start"
            />
          </div>

          {mode !== 'reset-password' ? (
            <div>
              <label className="mb-1 block text-xs text-ink-secondary">كلمة المرور</label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5 text-start"
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-apex-obsidian py-3 text-sm font-semibold text-bg-commerce cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? 'جاري التنفيذ...'
              : mode === 'login'
                ? 'دخول'
                : mode === 'register'
                  ? 'إنشاء الحساب'
                  : 'إرسال رابط الاستعادة'}
          </button>
        </form>

        {errorMessage ? (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
            {errorMessage}
          </p>
        ) : null}

        {statusMessage ? (
          <div className="space-y-3">
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{statusMessage}</p>
            {mode !== 'login' ? <EmailSpamNotice /> : null}
          </div>
        ) : mode !== 'login' ? (
          <EmailSpamNotice compact />
        ) : null}

        <div className="flex flex-wrap justify-between gap-2 border-t border-border-hairline pt-4 text-xs text-ink-secondary">
          {mode !== 'login' ? (
            <Link to="/auth/login" className="underline">
              لديك حساب؟ تسجيل الدخول
            </Link>
          ) : (
            <Link to="/auth/register" className="underline">
              حساب جديد؟ سجّل الآن
            </Link>
          )}
          <Link to="/auth/reset-password" className="underline">
            نسيت كلمة المرور؟
          </Link>
        </div>
      </div>
    </div>
  );
}
