import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { toast } from "sonner";

import type { Article } from "@/lib/article";

import { getSaveStatus, saveArticle } from "./actions";
import { SaveButton } from "./save-button";

vi.mock("./actions", () => ({
  getSaveStatus: vi.fn(),
  saveArticle: vi.fn(),
  deleteSavedArticle: vi.fn(),
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));
const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));

const ARTICLE: Article = {
  url: "https://blog.example.com/post",
  domain: "blog.example.com",
  title: "좋은 글의 조건",
  author: "김다영",
  published: "2026-11-18T00:00:00Z",
  markdown: "## 소제목\n\n본문",
};

const status = vi.mocked(getSaveStatus);
const save = vi.mocked(saveArticle);

beforeEach(() => {
  vi.clearAllMocks();
});

async function renderButton() {
  render(<SaveButton article={ARTICLE} />);
  await act(async () => {});
}

describe("저장 버튼", () => {
  test("로그인한 사용자가 아직 저장하지 않은 글이면 '저장' 버튼이 보인다 (기준 1)", async () => {
    status.mockResolvedValue({ signedIn: true, savedAt: null });
    await renderButton();
    expect(status).toHaveBeenCalledWith(ARTICLE.url);
    expect(screen.getByRole("button", { name: "저장" })).toBeEnabled();
  });

  test("저장 중에는 다시 누를 수 없고, 끝나면 '저장됨'과 목록 링크가 있는 알림이 나온다 (기준 2)", async () => {
    status.mockResolvedValue({ signedIn: true, savedAt: null });
    let finish!: (v: { status: "saved" }) => void;
    save.mockReturnValue(new Promise((r) => (finish = r)));
    await renderButton();

    fireEvent.click(screen.getByRole("button", { name: "저장" }));
    expect(screen.getByRole("button", { name: "저장 중…" })).toBeDisabled();
    expect(save).toHaveBeenCalledWith(ARTICLE);

    await act(async () => finish({ status: "saved" }));
    expect(screen.getByRole("button", { name: "저장됨" })).toBeDisabled();
    expect(toast.success).toHaveBeenCalledWith(
      "저장했습니다.",
      expect.objectContaining({ action: expect.objectContaining({ label: "저장한 글 보기" }) }),
    );
    const { action } = vi.mocked(toast.success).mock.calls[0][1] as unknown as {
      action: { onClick: () => void };
    };
    action.onClick();
    expect(push).toHaveBeenCalledWith("/saved");
  });

  test("저장에 실패하면 오류 알림이 뜨고 다시 누를 수 있는 '저장'으로 돌아온다 (기준 5)", async () => {
    status.mockResolvedValue({ signedIn: true, savedAt: null });
    save.mockResolvedValue({ status: "error" });
    await renderButton();

    fireEvent.click(screen.getByRole("button", { name: "저장" }));
    await act(async () => {});
    expect(toast.error).toHaveBeenCalledWith("저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
    expect(screen.getByRole("button", { name: "저장" })).toBeEnabled();
  });

  test("로그인하지 않았으면 저장하지 않고 로그인 안내와 로그인 링크를 보여 준다 (기준 6)", async () => {
    status.mockResolvedValue({ signedIn: false });
    await renderButton();

    fireEvent.click(screen.getByRole("button", { name: "저장" }));
    expect(save).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(
      "로그인하면 변환한 글을 저장할 수 있습니다.",
      expect.objectContaining({ action: expect.objectContaining({ label: "로그인" }) }),
    );
    const { action } = vi.mocked(toast).mock.calls[0][1] as unknown as { action: { onClick: () => void } };
    action.onClick();
    expect(push).toHaveBeenCalledWith("/auth/login?next=%2F");
  });

  test("이미 저장한 URL이면 '다시 저장'과 저장일 안내가 보인다 (기준 8)", async () => {
    status.mockResolvedValue({ signedIn: true, savedAt: "2026-12-02T03:00:00Z" });
    await renderButton();

    expect(screen.getByRole("button", { name: "다시 저장" })).toBeEnabled();
    expect(
      screen.getByText(
        "2026년 12월 2일에 저장한 글입니다. 다시 저장하면 지금 변환한 내용으로 바뀌고 목록 맨 위로 올라갑니다.",
      ),
    ).toBeInTheDocument();
  });

  test("다시 저장하면 교체했다는 알림과 함께 '저장됨'이 되고 안내는 사라진다 (기준 9)", async () => {
    status.mockResolvedValue({ signedIn: true, savedAt: "2026-12-02T03:00:00Z" });
    save.mockResolvedValue({ status: "saved" });
    await renderButton();

    fireEvent.click(screen.getByRole("button", { name: "다시 저장" }));
    await act(async () => {});
    expect(screen.getByRole("button", { name: "저장됨" })).toBeDisabled();
    expect(screen.queryByText(/에 저장한 글입니다/)).not.toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith(
      "지금 변환한 내용으로 바꿔 저장했습니다.",
      expect.objectContaining({ action: expect.objectContaining({ label: "저장한 글 보기" }) }),
    );
  });
});
