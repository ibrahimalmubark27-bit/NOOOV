"use server";

import { revalidatePath } from "next/cache";
import { db, isDatabaseConfigured } from "@/db";
import { subscribers } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import * as demo from "@/lib/demo-store";

export type ActionResult = { ok: boolean; message: string };

export async function subscribeToNewsletter(emailInput: string): Promise<ActionResult> {
  const email = emailInput.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, message: "Please enter a valid email address." };
  }

  if (!isDatabaseConfigured) {
    demo.subscribe(email);
    return { ok: true, message: "Welcome to the journal. You are on the list." };
  }

  try {
    await ensureSeeded();
    await db.insert(subscribers).values({ email }).onConflictDoNothing();
    revalidatePath("/admin");
    return { ok: true, message: "Welcome to the journal. You are on the list." };
  } catch {
    // Keep the storefront usable when the database is unreachable.
    demo.subscribe(email);
    return { ok: true, message: "Welcome to the journal. You are on the list." };
  }
}
