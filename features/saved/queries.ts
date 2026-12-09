import type { Article } from "@/lib/article";
import { createClient } from "@/lib/supabase/server";

import type { SavedArticleSummary } from "./saved-list";

// The list never reads markdown: saved bodies can be tens of thousands of characters.
export async function listSavedArticles(): Promise<SavedArticleSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, title, domain, saved_at, markdown_length")
    .order("saved_at", { ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    domain: row.domain,
    savedAt: row.saved_at,
    length: row.markdown_length,
  }));
}

export async function getSavedArticle(
  id: string,
): Promise<{ id: string; savedAt: string; article: Article } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, url, domain, title, author, published, markdown, saved_at")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const { saved_at, id: rowId, ...article } = data;
  return { id: rowId, savedAt: saved_at, article };
}
