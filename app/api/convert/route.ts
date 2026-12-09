import { extractArticle } from "@/features/extract";
import type { ConvertResponse } from "@/lib/article";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const result: ConvertResponse = await extractArticle(
    typeof body?.url === "string" ? body.url : "",
  );
  return Response.json(result, {
    status: result.status === "invalid_url" ? 400 : 200,
  });
}
