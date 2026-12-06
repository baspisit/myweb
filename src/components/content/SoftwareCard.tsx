import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon, CommandLineIcon } from '@heroicons/react/24/outline';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { OptionalImage } from '@/components/ui/OptionalImage';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { useLocale } from '@/hooks/useLocale';
import { softwareSlug } from '@/lib/imported-content';
import type { ImportedSoftware } from '@/types/imported-catalog';

export function SoftwareCard({
  software,
  headingLevel = 'h2',
}: {
  software: ImportedSoftware;
  headingLevel?: 'h2' | 'h3';
}) {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const Heading = headingLevel;
  const isLocalDownload = software.download.startsWith('/');
  const iconFallback = (
    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
      <CommandLineIcon aria-hidden="true" className="size-6" />
    </span>
  );

  const platformLabel =
    software.platform || tr('common.platformNotSpecified', 'Platform not specified', 'ไม่ระบุแพลตฟอร์ม');
  const description =
    software.description ??
    tr(
      'software.defaultSummary',
      'A downloadable PS ChemLab application for chemistry education and research.',
      'แอปพลิเคชันจาก PS ChemLab สำหรับการศึกษาและการวิจัยทางเคมี',
    );
  const detailsLabel = tr('actions.details', 'Details', 'รายละเอียด');
  const downloadLabel = isLocalDownload
    ? tr('actions.download', 'Download', 'ดาวน์โหลด')
    : tr('actions.download', 'Download', 'ดาวน์โหลด');

  return (
    <ContentCard className="flex h-full flex-col" interactive>
      <div className="flex items-start justify-between gap-4">
        {software.icon ? (
          <OptionalImage
            alt=""
            className="size-12 shrink-0 rounded-xl object-cover"
            fallback={iconFallback}
            loading="lazy"
            src={software.icon}
          />
        ) : (
          iconFallback
        )}
        <Badge tone={software.platform ? 'accent' : 'neutral'}>{platformLabel}</Badge>
      </div>
      <Heading className="mt-6 text-lg font-semibold">{software.name}</Heading>
      <p className="mt-2 flex-1 text-sm leading-6 text-muted">{description}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <SecondaryButton to={`/software/${softwareSlug(software.name)}`}>{detailsLabel}</SecondaryButton>
        {isLocalDownload ? (
          <PrimaryButton download href={software.download}>
            {downloadLabel} <ArrowDownTrayIcon aria-hidden="true" className="size-4" />
          </PrimaryButton>
        ) : (
          <PrimaryButton href={software.download} rel="noreferrer" target="_blank">
            {downloadLabel} <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-4" />
          </PrimaryButton>
        )}
      </div>
    </ContentCard>
  );
}
