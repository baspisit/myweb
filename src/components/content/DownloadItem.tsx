import { useLocale } from '@/hooks/useLocale';
import type { Download } from '@/types/content';

export function DownloadItem({ item }: { item: Download }) {
  const { localize } = useLocale();
  const isLocal = item.file.path.startsWith('/');
  return (
    <article className="border-b border-line py-4">
      {isLocal ? (
        <a className="font-medium text-brand hover:underline" download href={item.file.path}>
          {localize(item.title)}
        </a>
      ) : (
        <a className="font-medium text-brand hover:underline" href={item.file.path} rel="noreferrer" target="_blank">
          {localize(item.title)}
        </a>
      )}
    </article>
  );
}
