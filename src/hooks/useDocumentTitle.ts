import { useSeoMetadata, type SeoMetadataOptions } from './useSeoMetadata';

export function useDocumentTitle(
  title: string,
  description?: string,
  options?: SeoMetadataOptions,
) {
  useSeoMetadata(title, description, options);
}
