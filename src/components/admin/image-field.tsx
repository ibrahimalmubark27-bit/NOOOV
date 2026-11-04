/* eslint-disable @next/next/no-img-element */
"use client";

import { useRef, useState } from "react";

export function ImageField({
  value,
  onChange,
  label = "صورة المنتج",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const payload = (await response.json()) as { ok?: boolean; url?: string; error?: string };
      if (!response.ok || !payload.ok || !payload.url) {
        setError(payload.error ?? "تعذر رفع الصورة.");
        return;
      }
      onChange(payload.url);
    } catch {
      setError("تعذر رفع الصورة. تحقق من الاتصال.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex gap-3">
        <div className="h-28 w-24 shrink-0 overflow-hidden border border-[#ded4c6] bg-white">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[9px] tracking-[0.25em] text-muted">
              NOV
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="/images/hero.jpg أو رابط صورة"
            dir="ltr"
            className="admin-field text-xs"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="border border-[#ded4c6] bg-white px-3 py-2 text-xs text-ink transition hover:border-wine disabled:opacity-60"
            >
              {uploading ? "جارٍ الرفع…" : "رفع صورة من الجهاز"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="px-2 py-2 text-xs text-[#8a3b2c] hover:underline"
              >
                إزالة
              </button>
            )}
          </div>
          <p className="text-[10px] text-muted">JPG أو PNG أو WEBP — بحد أقصى 4 ميجابايت.</p>
          {error && <p className="text-xs text-[#8a3b2c]">{error}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
    </div>
  );
}
