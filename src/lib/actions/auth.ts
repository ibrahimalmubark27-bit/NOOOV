"use server";

import { redirect } from "next/navigation";
import { checkPassword, endAdminSession, startAdminSession } from "@/lib/auth";
import type { AdminResult } from "@/lib/admin-types";

export async function loginAction(password: string): Promise<AdminResult> {
  if (!checkPassword(password)) {
    return { ok: false, error: "كلمة المرور غير صحيحة. حاول مرة أخرى." };
  }
  await startAdminSession();
  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  await endAdminSession();
  redirect("/admin/login");
}
