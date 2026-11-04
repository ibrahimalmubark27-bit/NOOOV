"use server";

import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { revalidatePath } from "next/cache";

export type ActionResult = { ok: boolean; message: string };

export async function subscribeToNewsletter(emailInput: string): Promise<ActionResult> {
  const email = emailInput.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, message: "Please enter a valid email address." };
  }

  try {
    await ensureSeeded();
    await db.insert(subscribers).values({ email }).onConflictDoNothing();
    revalidatePath("/admin");
    return { ok: true, message: "Welcome to the journal. You are on the list." };
  } catch {
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
