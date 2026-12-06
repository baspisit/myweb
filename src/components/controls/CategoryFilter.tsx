import { Select } from '@/components/ui/Select';
import { useLocale } from '@/hooks/useLocale';

export function CategoryFilter({
  categories,
  value,
  onChange,
}: {
  categories: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const { localize } = useLocale();
  return (
    <Select
      aria-label={localize({ en: 'Category', th: 'หมวดหมู่' })}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{localize({ en: 'All categories', th: 'ทุกหมวดหมู่' })}</option>
      {categories.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </Select>
  );
}
