"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "@/lib/actions/auth";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const result = await loginAction(password);
    if (!result.ok) {
      setError(result.error ?? "تعذر تسجيل الدخول.");
      setPending(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="password">كلمة المرور</label>
        <input
          id="password"
          type="password"
          required
          autoFocus
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          dir="ltr"
          className="admin-field py-3 text-center tracking-[0.3em]"
        />
      </div>
      {error && (
        <p className="rounded border border-[#e0b3a8] bg-[#f9e7e2] px-4 py-2.5 text-sm text-[#8a3b2c]">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-wine w-full">
        {pending ? "جارٍ الدخول…" : "دخول إلى الاستوديو"}
      </button>
    </form>
  );
}
