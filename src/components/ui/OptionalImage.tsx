import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';

export function OptionalImage({
  src,
  fallback,
  loading = 'lazy',
  decoding = 'async',
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { src?: string | null; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || !src.trim() || failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      loading={loading}
      decoding={decoding}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}
