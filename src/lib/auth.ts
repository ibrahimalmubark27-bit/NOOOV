import { createHmac } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "nov_admin_session";

function adminPassword() {
  return process.env.ADMIN_PASSWORD ?? "nov2026";
}

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? "nov-studio-dev-secret";
}

function expectedToken() {
  return createHmac("sha256", sessionSecret())
    .update("nov-admin-v1")
    .digest("hex");
}

export function checkPassword(input: string) {
  return input.length > 0 && input === adminPassword();
}

export async function isAdmin() {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === expectedToken();
}

export async function startAdminSession() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, expectedToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function endAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
