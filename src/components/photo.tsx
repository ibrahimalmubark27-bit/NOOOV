/* eslint-disable @next/next/no-img-element */

type PhotoProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
};

export function Photo({ src, alt, className = "", loading = "lazy" }: PhotoProps) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-linen text-[10px] tracking-[0.35em] text-muted uppercase ${className}`}
      >
        NOV
      </div>
    );
  }
  return (
    <img src={src} alt={alt} loading={loading} decoding="async" className={className} />
  );
}
