import { Select } from '@/components/ui/Select';
import { useLocale } from '@/hooks/useLocale';

export function SortControl({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { localize } = useLocale();
  return (
    <Select
      aria-label={localize({ en: 'Sort', th: 'เรียงลำดับ' })}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="newest">{localize({ en: 'Newest', th: 'ล่าสุด' })}</option>
      <option value="title">{localize({ en: 'Title', th: 'ชื่อเรื่อง' })}</option>
    </Select>
  );
}
