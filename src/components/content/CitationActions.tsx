import { useEffect, useState } from 'react';
import {
  CheckIcon,
  ClipboardDocumentIcon,
  CodeBracketIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import { useLocale } from '@/hooks/useLocale';

type CopyTarget = 'apa' | 'bibtex';
type CopyState = { target: CopyTarget; status: 'copied' | 'error' } | null;

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CitationActions({
  citation,
  bibtex,
  className = '',
}: {
  citation: string;
  bibtex?: string;
  className?: string;
}) {
  const { locale, t } = useLocale();
  const [copyState, setCopyState] = useState<CopyState>(null);

  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  useEffect(() => {
    if (!copyState) return;
    const timer = window.setTimeout(() => setCopyState(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const handleCopy = async (target: CopyTarget, value: string) => {
    const ok = await writeClipboard(value);
    setCopyState({ target, status: ok ? 'copied' : 'error' });
  };

  const buttonClasses = (target: CopyTarget) => {
    if (copyState?.target === target && copyState.status === 'copied') {
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    }
    if (copyState?.target === target && copyState.status === 'error') {
      return 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300';
    }
    return 'border-line bg-canvas text-ink hover:border-accent hover:text-accent';
  };

  const renderLabel = (target: CopyTarget) => {
    if (copyState?.target === target) {
      if (copyState.status === 'error') {
        return tr('actions.copyFailed', 'Copy failed', 'คัดลอกไม่สำเร็จ');
      }
      return target === 'bibtex'
        ? tr('actions.copiedBibtex', 'BibTeX copied!', 'คัดลอก BibTeX แล้ว!')
        : tr('actions.copiedApa', 'APA copied!', 'คัดลอก APA แล้ว!');
    }
    return target === 'bibtex'
      ? tr('actions.copyBibtex', 'Copy BibTeX', 'คัดลอก BibTeX')
      : tr('actions.copyCitation', 'Copy APA', 'คัดลอก APA');
  };

  const renderIcon = (target: CopyTarget, DefaultIcon: typeof ClipboardDocumentIcon) => {
    if (copyState?.target === target) {
      return copyState.status === 'copied' ? (
        <CheckIcon aria-hidden="true" className="size-3.5" />
      ) : (
        <ExclamationCircleIcon aria-hidden="true" className="size-3.5" />
      );
    }
    return <DefaultIcon aria-hidden="true" className="size-3.5" />;
  };

  return (
    <div aria-live="polite" className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        className={`inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1.5 text-xs font-semibold transition ${buttonClasses('apa')}`}
        onClick={() => void handleCopy('apa', citation)}
        type="button"
      >
        {renderIcon('apa', ClipboardDocumentIcon)}
        <span>{renderLabel('apa')}</span>
      </button>
      {bibtex && (
        <button
          className={`inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1.5 text-xs font-semibold transition ${buttonClasses('bibtex')}`}
          onClick={() => void handleCopy('bibtex', bibtex)}
          type="button"
        >
          {renderIcon('bibtex', CodeBracketIcon)}
          <span>{renderLabel('bibtex')}</span>
        </button>
      )}
    </div>
  );
}
