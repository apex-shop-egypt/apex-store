import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-5 pt-32 pb-20 text-center space-y-4">
      <p className="text-xs font-semibold tracking-widest text-ink-muted">404</p>
      <h1 className="text-3xl font-semibold text-ink-primary">الصفحة غير موجودة</h1>
      <p className="text-sm text-ink-secondary">الرابط المطلوب غير متاح أو تم تغييره.</p>
      <Link
        to="/"
        className="inline-flex rounded-full bg-apex-obsidian px-6 py-2.5 text-sm font-medium text-bg-commerce"
      >
        العودة إلى الرئيسية
      </Link>
    </div>
  );
}
