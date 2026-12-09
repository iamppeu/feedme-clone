import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import Home from "@/app/page";
import type { Article, ConvertResponse } from "@/lib/article";

vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));
// The result card now carries the save action; stub its router and server boundary.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/features/saved/actions", () => ({
  getSaveStatus: vi.fn().mockResolvedValue({ signedIn: false }),
  saveArticle: vi.fn(),
  deleteSavedArticle: vi.fn(),
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }),
}));

const ARTICLE: Article = {
  url: "https://blog.example.com/post",
  domain: "blog.example.com",
  title: "좋은 글의 조건",
  author: "김다영",
  published: "2026-11-18T00:00:00Z",
  markdown: [
    "## 소제목",
    "",
    "- 하나",
    "- 둘",
    "",
    "[링크](https://example.com)",
    "",
    "```js",
    "const a = 1;",
    "```",
    "",
    "| 열1 | 열2 |",
    "| --- | --- |",
    "| 값1 | 값2 |",
  ].join("\n"),
};

let fetchMock: ReturnType<typeof vi.fn>;
let writeText: ReturnType<typeof vi.fn>;
let openMock: ReturnType<typeof vi.fn>;

function respond(body: ConvertResponse) {
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body)));
}

function urlInput() {
  return screen.getByLabelText("페이지 URL");
}

async function convert(url = ARTICLE.url, body: ConvertResponse = { status: "ok", article: ARTICLE }) {
  respond(body);
  fireEvent.change(urlInput(), { target: { value: url } });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  openMock = vi.fn();
  vi.stubGlobal("open", openMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("입력", () => {
  test("변환 중에는 로딩 상태가 보이고 변환 버튼을 누를 수 없다 (기준 1)", async () => {
    render(<Home />);
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise<Response>((r) => (resolve = r)));
    fireEvent.change(urlInput(), { target: { value: ARTICLE.url } });
    fireEvent.click(screen.getByRole("button", { name: "변환하기" }));

    const busy = await screen.findByRole("button", { name: /변환 중/ });
    expect(busy).toBeDisabled();
    expect(screen.getByLabelText("변환 중")).toHaveAttribute("aria-busy", "true");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => resolve(new Response(JSON.stringify({ status: "ok", article: ARTICLE }))));
    expect(await screen.findByRole("heading", { name: ARTICLE.title })).toBeInTheDocument();
  });

  test.each(["", "example.com", "ftp://example.com"])(
    "잘못된 값 %j은 요청 없이 오류 문구를 보여 준다 (기준 2)",
    async (value) => {
      render(<Home />);
      fireEvent.change(urlInput(), { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "변환하기" }));

      expect(await screen.findByText(/http:\/\/ 또는 https:\/\/로 시작하는 URL/)).toBeInTheDocument();
      expect(urlInput()).toHaveAttribute("aria-invalid", "true");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  test("지우기는 입력값, 결과, 프롬프트 선택을 처음 상태로 돌린다 (기준 3, 17)", async () => {
    render(<Home />);
    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });
    fireEvent.click(screen.getByRole("button", { name: /직접 입력/ }));
    fireEvent.change(screen.getByLabelText("직접 입력한 프롬프트"), { target: { value: "팁만" } });

    fireEvent.click(screen.getByRole("button", { name: "지우기" }));

    expect(urlInput()).toHaveValue("");
    expect(screen.queryByRole("heading", { name: ARTICLE.title })).not.toBeInTheDocument();
    expect(screen.getByText("변환한 본문이 여기에 나옵니다")).toBeInTheDocument();

    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });
    expect(screen.queryByLabelText("직접 입력한 프롬프트")).not.toBeInTheDocument();
    for (const chip of ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"]) {
      expect(screen.getByRole("button", { name: chip })).toHaveAttribute("aria-pressed", "false");
    }
  });

  test("지우기는 오류 문구도 없앤다 (기준 3)", async () => {
    render(<Home />);
    fireEvent.change(urlInput(), { target: { value: "nope" } });
    fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
    await screen.findByText(/로 시작하는 URL/);
    fireEvent.click(screen.getByRole("button", { name: "지우기" }));
    expect(screen.queryByText(/로 시작하는 URL/)).not.toBeInTheDocument();
  });
});

describe("변환 결과 상태", () => {
  test("가져오기 실패는 이유를 보여 주고 입력값을 남긴다 (기준 5)", async () => {
    render(<Home />);
    await convert(ARTICLE.url, { status: "fetch_failed", message: "사이트가 403 Forbidden로 응답했습니다." });

    expect(await screen.findByText("페이지를 가져오지 못했습니다")).toBeInTheDocument();
    expect(screen.getByText(/403 Forbidden/)).toBeInTheDocument();
    expect(urlInput()).toHaveValue(ARTICLE.url);

    respond({ status: "ok", article: ARTICLE });
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(await screen.findByRole("heading", { name: ARTICLE.title })).toBeInTheDocument();
  });

  test("본문이 비면 본문을 찾지 못했다는 상태가 나온다 (기준 6)", async () => {
    render(<Home />);
    await convert(ARTICLE.url, { status: "no_content" });
    expect(await screen.findByText("본문을 찾지 못했습니다")).toBeInTheDocument();
  });

  test("헤더에 제목과 저자, 아래에 서식이 적용된 Markdown이 나온다 (기준 7, 8)", async () => {
    const { container } = render(<Home />);
    await convert();

    expect(await screen.findByRole("heading", { level: 2, name: ARTICLE.title })).toBeInTheDocument();
    expect(screen.getByTestId("article-author")).toHaveTextContent("by 김다영");
    expect(screen.getByRole("heading", { level: 2, name: "소제목" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "링크" })).toHaveAttribute("href", "https://example.com");
    expect(container.querySelector("pre code")).toHaveTextContent("const a = 1;");
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(container.textContent).not.toContain("## 소제목");
  });

  test("저자가 없으면 저자 자리를 감춘다 (기준 7)", async () => {
    render(<Home />);
    await convert(ARTICLE.url, { status: "ok", article: { ...ARTICLE, author: "" } });
    await screen.findByRole("heading", { name: ARTICLE.title });
    expect(screen.queryByTestId("article-author")).not.toBeInTheDocument();
  });
});

describe("내보내기", () => {
  test("복사하기는 프롬프트 없이 Markdown 전체를 복사하고 피드백을 보인다 (기준 9, 11)", async () => {
    render(<Home />);
    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });
    fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));

    fireEvent.click(screen.getByRole("button", { name: "복사하기" }));

    expect(await screen.findByRole("button", { name: "복사됨" })).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(ARTICLE.markdown);
  });

  test("다운로드는 제목으로 만든 이름의 .md 파일에 Markdown만 담는다 (기준 10, 11)", async () => {
    const createObjectURL = vi.fn().mockReturnValue("blob:x");
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      expect(this.download).toBe("좋은-글의-조건.md");
    });
    render(<Home />);
    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });
    fireEvent.click(screen.getByRole("button", { name: "쉽게 설명해줘" }));

    fireEvent.click(screen.getByRole("button", { name: ".md 다운로드" }));

    expect(clickSpy).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(await blob.text()).toBe(ARTICLE.markdown);
    clickSpy.mockRestore();
  });

  test("짧은 내용은 프롬프트, 빈 줄, Markdown을 q 링크에 실어 새 탭으로 연다 (기준 12, 13)", async () => {
    render(<Home />);
    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });
    fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));

    fireEvent.click(screen.getByRole("button", { name: "Claude로 열기" }));

    expect(openMock).toHaveBeenCalledTimes(1);
    const [href, target] = openMock.mock.calls[0];
    expect(target).toBe("_blank");
    const opened = new URL(href);
    expect(opened.origin + opened.pathname).toBe("https://claude.ai/new");
    expect(opened.searchParams.get("q")).toBe(`이 글을 핵심만 요약해줘.\n\n${ARTICLE.markdown}`);
    expect(writeText).not.toHaveBeenCalled();
  });

  test("긴 내용은 전체를 복사하고 빈 새 대화를 연 뒤 붙여넣기 안내를 보인다 (기준 14)", async () => {
    const long = { ...ARTICLE, markdown: "가".repeat(7000) };
    render(<Home />);
    await convert(ARTICLE.url, { status: "ok", article: long });
    await screen.findByRole("heading", { name: ARTICLE.title });

    fireEvent.click(screen.getByRole("button", { name: "ChatGPT로 열기" }));

    expect(await screen.findByText("ChatGPT를 열고 내용을 클립보드에 복사했습니다")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(long.markdown);
    expect(openMock).toHaveBeenCalledWith("https://chatgpt.com/", "_blank", expect.any(String));

    fireEvent.click(screen.getByRole("button", { name: "안내 닫기" }));
    expect(screen.queryByText(/클립보드에 복사했습니다/)).not.toBeInTheDocument();
  });
});

describe("프롬프트", () => {
  test("최대 하나만 고르고, 다시 누르면 풀린다 (기준 15)", async () => {
    render(<Home />);
    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });
    const summary = screen.getByRole("button", { name: "요약해줘" });
    const translate = screen.getByRole("button", { name: "한국어로 번역해줘" });

    fireEvent.click(summary);
    expect(summary).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(translate);
    expect(translate).toHaveAttribute("aria-pressed", "true");
    expect(summary).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(translate);
    expect(translate).toHaveAttribute("aria-pressed", "false");
  });

  test("직접 입력을 고르면 입력 필드가 나오고 그 값이 프롬프트로 쓰인다 (기준 16)", async () => {
    render(<Home />);
    await convert();
    await screen.findByRole("heading", { name: ARTICLE.title });

    fireEvent.click(screen.getByRole("button", { name: /직접 입력/ }));
    fireEvent.change(screen.getByLabelText("직접 입력한 프롬프트"), { target: { value: "팁만 뽑아줘" } });
    fireEvent.click(screen.getByRole("button", { name: "ChatGPT로 열기" }));
    const q = new URL(openMock.mock.calls[0][0]).searchParams.get("q");
    expect(q).toBe(`팁만 뽑아줘\n\n${ARTICLE.markdown}`);

    fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));
    await waitFor(() => expect(screen.queryByLabelText("직접 입력한 프롬프트")).not.toBeInTheDocument());
  });
});
