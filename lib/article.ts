// Contract shared by the convert API (server) and the converter screen (client).

export type Article = {
  url: string;
  domain: string;
  title: string;
  /** Empty string when defuddle found no author. */
  author: string;
  /** Raw date string from defuddle, empty when not found. */
  published: string;
  markdown: string;
};

export type ConvertResponse =
  | { status: "ok"; article: Article }
  | { status: "no_content" }
  | { status: "fetch_failed"; message: string }
  | { status: "invalid_url"; message: string };

export const INVALID_URL_MESSAGE =
  "http:// 또는 https://로 시작하는 URL을 입력해 주세요.";

/** Returns the parsed URL only for http(s) URLs. */
export function parseHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
