"use server";

import { revalidatePath } from "next/cache";

import type { Article } from "@/lib/article";
import { createClient } from "@/lib/supabase/server";

export type SaveStatus = { signedIn: false } | { signedIn: true; savedAt: string | null };
export type SaveResult = { status: "saved" } | { status: "signed_out" } | { status: "error" };
export type DeleteResult = { status: "deleted" } | { status: "error" };

async function currentUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims?.sub as string | undefined };
}

export async function getSaveStatus(url: string): Promise<SaveStatus> {
  const { supabase, userId } = await currentUserId();
  if (!userId) return { signedIn: false };
  const { data } = await supabase
    .from("saved_articles")
    .select("saved_at")
    .eq("url", url)
    .maybeSingle();
  return { signedIn: true, savedAt: data?.saved_at ?? null };
}

// One saved article per user and final URL: saving again replaces the snapshot.
export async function saveArticle(article: Article): Promise<SaveResult> {
  const { supabase, userId } = await currentUserId();
  if (!userId) return { status: "signed_out" };
  const { error } = await supabase.from("saved_articles").upsert(
    {
      url: article.url,
      domain: article.domain,
      title: article.title,
      author: article.author,
      published: article.published,
      markdown: article.markdown,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,url" },
  );
  if (error) return { status: "error" };
  revalidatePath("/saved");
  return { status: "saved" };
}

export async function deleteSavedArticle(id: string): Promise<DeleteResult> {
  const { supabase, userId } = await currentUserId();
  if (!userId) return { status: "error" };
  const { error } = await supabase.from("saved_articles").delete().eq("id", id);
  if (error) return { status: "error" };
  revalidatePath("/saved");
  return { status: "deleted" };
}
