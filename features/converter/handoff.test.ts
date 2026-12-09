import { describe, expect, test } from "vitest";

import {
  LINK_LIMIT,
  buildPayload,
  markdownFileName,
  planHandoff,
  resolvePrompt,
} from "./handoff";

describe("넘길 내용 조립 (기준 12, 16)", () => {
  test("프롬프트가 있으면 프롬프트, 빈 줄, Markdown 순서다", () => {
    expect(buildPayload("요약해줘", "# 제목")).toBe("요약해줘\n\n# 제목");
  });

  test("프롬프트가 없으면 Markdown만 넘긴다", () => {
    expect(buildPayload("", "# 제목")).toBe("# 제목");
  });

  test("직접 입력은 입력값을, 선택 없음은 빈 프롬프트를 쓴다", () => {
    expect(resolvePrompt("custom", "  팁만 뽑아줘 ")).toBe("팁만 뽑아줘");
    expect(resolvePrompt(null, "무시됨")).toBe("");
    expect(resolvePrompt("summary", "")).toBe("이 글을 핵심만 요약해줘.");
  });
});

describe("링크와 복사 방식 가르기 (기준 13, 14)", () => {
  test("6,000자 이하는 q 파라미터에 전부 싣는다", () => {
    const payload = "가".repeat(LINK_LIMIT);
    const plan = planHandoff("claude", payload);
    expect(plan.mode).toBe("link");
    const url = new URL(plan.url);
    expect(url.origin + url.pathname).toBe("https://claude.ai/new");
    expect(url.searchParams.get("q")).toBe(payload);

    const chatgpt = new URL(planHandoff("chatgpt", "a & b").url);
    expect(chatgpt.origin).toBe("https://chatgpt.com");
    expect(chatgpt.searchParams.get("q")).toBe("a & b");
  });

  test("6,000자를 넘으면 빈 새 대화를 열고 내용 전체를 복사한다", () => {
    const payload = "a".repeat(LINK_LIMIT + 1);
    expect(planHandoff("chatgpt", payload)).toEqual({
      mode: "clipboard",
      url: "https://chatgpt.com/",
      payload,
    });
    expect(planHandoff("claude", payload).url).toBe("https://claude.ai/new");
  });
});

describe(".md 파일 이름 (기준 10)", () => {
  test("페이지 제목에서 파일 이름을 만든다", () => {
    expect(markdownFileName("Use the saw: fear/the saw?", "stephango.com")).toBe(
      "Use-the-saw-fearthe-saw.md",
    );
  });

  test("제목이 없으면 도메인 이름을 쓴다", () => {
    expect(markdownFileName("  ", "example.com")).toBe("example.com.md");
  });
});
