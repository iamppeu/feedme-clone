// @vitest-environment node
import { describe, expect, test, vi } from "vitest";

import { extractArticle } from "./extract-article";

function htmlResponse(html: string, init: ResponseInit = {}) {
  return new Response(html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
    ...init,
  });
}

const ARTICLE_HTML = `<!doctype html><html><head>
<title>테스트 글</title><meta name="author" content="김다영">
</head><body><article>
<h1>테스트 글</h1>
<p>첫 문단입니다. 본문 추출이 잘 되는지 확인하기 위해 충분히 긴 문장을 씁니다. 이 문장은 defuddle이 본문으로 판단할 만큼 길어야 합니다.</p>
<h2>목록</h2><ul><li>하나</li><li>둘</li></ul>
<p>두 번째 문단도 충분히 길게 씁니다. <a href="https://example.com">링크</a>도 들어 있습니다. 내용이 짧으면 본문이 아니라고 볼 수 있습니다.</p>
</article></body></html>`;

describe("extractArticle", () => {
  test("defuddle로 제목, 저자, Markdown을 뽑는다 (기준 4, 7)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(htmlResponse(ARTICLE_HTML));
    const result = await extractArticle("https://blog.example.com/post", fetchMock);

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.article.title).toBe("테스트 글");
    expect(result.article.author).toBe("김다영");
    expect(result.article.domain).toBe("blog.example.com");
    expect(result.article.markdown).toContain("- 하나");
    expect(result.article.markdown).toContain("[링크](https://example.com");
  });

  test("http(s)가 아닌 URL은 요청하지 않는다 (기준 2)", async () => {
    const fetchMock = vi.fn();
    const result = await extractArticle("ftp://example.com", fetchMock);
    expect(result.status).toBe("invalid_url");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("4xx·5xx 응답은 상태 코드가 담긴 오류로 끝난다 (기준 5)", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(htmlResponse("no", { status: 403, statusText: "Forbidden" }));
    const result = await extractArticle("https://example.com", fetchMock);
    expect(result).toEqual({
      status: "fetch_failed",
      message: expect.stringContaining("403 Forbidden"),
    });
  });

  test("네트워크 오류는 연결 실패 오류로 끝난다 (기준 5)", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    const result = await extractArticle("https://nope.invalid", fetchMock);
    expect(result).toEqual({
      status: "fetch_failed",
      message: expect.stringContaining("연결하지 못했습니다"),
    });
  });

  test("HTML이 아닌 응답은 형식이 담긴 오류로 끝난다 (기준 5)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("{}", { headers: { "content-type": "application/json" } }),
    );
    const result = await extractArticle("https://example.com/data.json", fetchMock);
    expect(result).toEqual({
      status: "fetch_failed",
      message: expect.stringContaining("application/json"),
    });
  });

  test("본문이 비면 no_content다 (기준 6)", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        htmlResponse('<html><head><title>앱</title></head><body><div id="root"></div></body></html>'),
      );
    const result = await extractArticle("https://app.example.com", fetchMock);
    expect(result).toEqual({ status: "no_content" });
  });
});
