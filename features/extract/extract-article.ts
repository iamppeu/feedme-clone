import { Defuddle } from "defuddle/node";

import {
  INVALID_URL_MESSAGE,
  parseHttpUrl,
  type ConvertResponse,
} from "@/lib/article";

const FETCH_TIMEOUT_MS = 15_000;

/**
 * Fetches a page on the server (browsers would hit CORS) and turns its main
 * content into Markdown with defuddle.
 */
export async function extractArticle(
  rawUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ConvertResponse> {
  const url = parseHttpUrl(rawUrl);
  if (!url) return { status: "invalid_url", message: INVALID_URL_MESSAGE };

  let response: Response;
  try {
    response = await fetchImpl(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; feedme/0.1)",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
      },
    });
  } catch {
    return {
      status: "fetch_failed",
      message:
        "사이트에 연결하지 못했습니다. 주소가 맞는지, 사이트가 열려 있는지 확인해 주세요.",
    };
  }

  if (!response.ok) {
    const label = `${response.status}${response.statusText ? ` ${response.statusText}` : ""}`;
    const hint =
      response.status === 401 || response.status === 403
        ? " 자동 요청을 막아 두었거나 로그인이 필요한 사이트일 수 있습니다."
        : "";
    return {
      status: "fetch_failed",
      message: `사이트가 ${label} 오류로 응답했습니다.${hint}`,
    };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!/text\/html|application\/xhtml\+xml/i.test(contentType)) {
    const kind = contentType.split(";")[0].trim() || "알 수 없는 형식";
    return {
      status: "fetch_failed",
      message: `HTML 페이지가 아닙니다(${kind}). 본문이 있는 웹 페이지 주소를 넣어 주세요.`,
    };
  }

  const finalUrl = response.url || url.href;
  const html = await response.text();
  const result = await Defuddle(html, finalUrl, { markdown: true });
  const markdown = (result.content ?? "").trim();
  if (!markdown) return { status: "no_content" };

  const domain = result.domain || new URL(finalUrl).hostname;
  return {
    status: "ok",
    article: {
      url: finalUrl,
      domain,
      title: result.title?.trim() || domain,
      author: result.author?.trim() ?? "",
      published: result.published?.trim() ?? "",
      markdown,
    },
  };
}
