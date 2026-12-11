import { MailWarning } from 'lucide-react';

interface EmailSpamNoticeProps {
  compact?: boolean;
}

/**
 * Clear Arabic guide explaining where to find verification / password-reset emails
 * inside the Gmail / Outlook Spam (Junk) folder step by step.
 */
export function EmailSpamNotice({ compact = false }: EmailSpamNoticeProps) {
  return (
    <div
      role="note"
      className="rounded-2xl border border-amber-300/80 bg-amber-50/90 p-3.5 sm:p-4 text-xs text-amber-950 space-y-2 text-start"
    >
      <div className="flex items-start gap-2 font-semibold">
        <MailWarning className="h-4 w-4 shrink-0 mt-0.5 text-amber-800" />
        <span>
          مهم جداً: لو مالقتش رسالة التفعيل في البريد العادي (Inbox)، هتلاقيها غالباً في مجلد الرسائل
          غير المرغوب فيها (Spam)!
        </span>
      </div>

      <ol className="list-decimal ps-5 space-y-1 text-[11px] sm:text-xs leading-relaxed text-amber-900/90">
        <li>
          افتح تطبيق <strong>Gmail</strong> (أو بريدك الإلكتروني) وانتظر دقيقة، وإذا لم تظهر في{' '}
          <strong>البريد الوارد (Inbox / الأساسية)</strong>:
        </li>
        <li>
          اضغط على <strong>القائمة الجانبية (☰)</strong> أعلى الشاشة، ثم انزل واختر{' '}
          <strong>«رسائل غير مرغوب فيها» (Spam)</strong> أو <strong>«غير هام» (Junk)</strong>
          {!compact ? ' (أو «كل البريد / All Mail» وابحث في البحث عن apex أو noreply).' : '.'}
        </li>
        <li>
          افتح الرسالة واضغط على رابط التفعيل بداخلها
          {!compact
            ? ' — ويُفضل الضغط على «ليست رسالة غير مرغوب فيها / Not spam» لتصلك رسائلنا في البريد العادي مستقبلاً.'
            : '، ثم ارجع هنا واضغط «تحقّق من التفعيل الآن».'}
        </li>
      </ol>
    </div>
  );
}
