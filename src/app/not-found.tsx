import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <p className="eyebrow text-muted">404</p>
      <h1 className="mt-4 font-serif text-5xl text-ink">This page has moved on.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60">
        The piece or page you were looking for is no longer here. The collection is always a good
        place to begin again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-wine">Shop the collection</Link>
        <Link href="/" className="btn btn-outline-ink">Back home</Link>
      </div>
    </div>
  );
}
