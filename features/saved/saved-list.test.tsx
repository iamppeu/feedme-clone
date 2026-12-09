import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { toast } from "sonner";

import { deleteSavedArticle } from "./actions";
import { SavedList, type SavedArticleSummary } from "./saved-list";

vi.mock("./actions", () => ({
  getSaveStatus: vi.fn(),
  saveArticle: vi.fn(),
  deleteSavedArticle: vi.fn(),
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

const ITEMS: SavedArticleSummary[] = [
  {
    id: "a1",
    title: "React 서버 컴포넌트에서 데이터 요청이 두 번 도는 이유",
    domain: "blog.dayoung.dev",
    savedAt: "2026-12-09T01:00:00Z",
    length: 8412,
  },
  {
    id: "b2",
    title: "마크다운 - 위키백과, 우리 모두의 백과사전",
    domain: "ko.wikipedia.org",
    savedAt: "2026-12-08T01:00:00Z",
    length: 31204,
  },
];

const del = vi.mocked(deleteSavedArticle);

beforeEach(() => vi.clearAllMocks());

describe("저장한 글 목록", () => {
  test("각 항목에 제목, 도메인, 저장일, 글자 수가 보이고 상세로 연결된다 (기준 12, 14)", () => {
    render(<SavedList items={ITEMS} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);

    const first = within(items[0]);
    const link = first.getByRole("link", { name: /React 서버 컴포넌트/ });
    expect(link).toHaveAttribute("href", "/saved/a1");
    expect(first.getByText("blog.dayoung.dev")).toBeInTheDocument();
    expect(first.getByText("2026년 12월 9일 저장")).toBeInTheDocument();
    expect(first.getByText("8,412자")).toBeInTheDocument();
  });

  test("저장한 글이 없으면 빈 상태와 변환 화면 링크가 나온다 (기준 13)", () => {
    render(<SavedList items={[]} />);
    expect(screen.getByText("아직 저장한 글이 없습니다")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "글 변환하러 가기" })).toHaveAttribute("href", "/");
  });

  test("삭제를 누르면 제목과 되돌릴 수 없다는 확인이 나오고, 취소하면 지우지 않는다 (기준 18)", async () => {
    render(<SavedList items={ITEMS} />);
    fireEvent.click(screen.getByRole("button", { name: `${ITEMS[1].title} 삭제` }));

    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText("저장한 글을 삭제할까요?")).toBeInTheDocument();
    expect(within(dialog).getByText(new RegExp(ITEMS[1].title))).toBeInTheDocument();
    expect(within(dialog).getByText(/되돌릴 수 없습니다/)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
    expect(del).not.toHaveBeenCalled();
  });

  test("확인하면 그 글을 지우고 삭제했다는 알림을 보여 준다 (기준 19)", async () => {
    del.mockResolvedValue({ status: "deleted" });
    render(<SavedList items={ITEMS} />);
    fireEvent.click(screen.getByRole("button", { name: `${ITEMS[1].title} 삭제` }));

    const dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "삭제" }));
    await act(async () => {});
    expect(del).toHaveBeenCalledWith("b2");
    expect(toast.success).toHaveBeenCalledWith("저장한 글을 삭제했습니다.");
  });
});
