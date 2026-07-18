"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, isAuthed } from "@/lib/auth";
import { extractCodes, extractEmails } from "@/lib/csv";
import { createCampaign, insertCodes, insertGuests } from "@/lib/queries";

export type ActionState = { error?: string; ok?: string };

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const token = String(formData.get("token") ?? "");
  if (!process.env.ADMIN_TOKEN || token !== process.env.ADMIN_TOKEN) {
    return { error: "Token incorrecto." };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin");
}

async function guard() {
  if (!(await isAuthed())) throw new Error("No autorizado");
}

export async function createCampaignAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await guard();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Ponle un nombre a la campaña." };
  const campaign = await createCampaign(name);
  revalidatePath("/admin");
  redirect(`/admin/${campaign.id}`);
}

export async function uploadCodesAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await guard();
  const id = String(formData.get("campaignId") ?? "");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0)
    return { error: "Sube un archivo CSV." };
  const codes = extractCodes(await file.text());
  if (codes.length === 0) return { error: "No encontré códigos en el CSV." };
  const inserted = await insertCodes(id, codes);
  revalidatePath(`/admin/${id}`);
  return {
    ok: `${inserted} códigos nuevos agregados (${codes.length} en el archivo).`,
  };
}

export async function uploadGuestsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await guard();
  const id = String(formData.get("campaignId") ?? "");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0)
    return { error: "Sube un archivo CSV." };
  const emails = extractEmails(await file.text());
  if (emails.length === 0) return { error: "No encontré correos en el CSV." };
  const inserted = await insertGuests(id, emails);
  revalidatePath(`/admin/${id}`);
  return {
    ok: `${inserted} correos nuevos agregados (${emails.length} detectados).`,
  };
}
