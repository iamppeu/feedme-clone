"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookmarkCheckIcon, BookmarkIcon, Loader2Icon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Article } from "@/lib/article";

import { getSaveStatus, saveArticle } from "./actions";
import { formatSavedDate } from "./format";

type State =
  | { kind: "checking" }
  | { kind: "signed_out" }
  | { kind: "ready"; savedAt: string | null }
  | { kind: "saving"; savedAt: string | null }
  | { kind: "saved" };

// Save action for a converted article; rendered in the result card's export row.
export function SaveButton({ article }: { article: Article }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "checking" });

  useEffect(() => {
    let active = true;
    getSaveStatus(article.url)
      .then((status) => {
        if (!active) return;
        setState(status.signedIn ? { kind: "ready", savedAt: status.savedAt } : { kind: "signed_out" });
      })
      .catch(() => active && setState({ kind: "ready", savedAt: null }));
    return () => {
      active = false;
    };
  }, [article.url]);

  async function save() {
    if (state.kind === "signed_out") {
      toast("로그인하면 변환한 글을 저장할 수 있습니다.", {
        action: { label: "로그인", onClick: () => router.push(`/auth/login?next=${encodeURIComponent("/")}`) },
      });
      return;
    }
    if (state.kind !== "ready") return;
    const replacing = state.savedAt !== null;
    setState({ kind: "saving", savedAt: state.savedAt });

    const result = await saveArticle(article).catch(() => ({ status: "error" as const }));
    if (result.status === "saved") {
      setState({ kind: "saved" });
      toast.success(replacing ? "지금 변환한 내용으로 바꿔 저장했습니다." : "저장했습니다.", {
        action: { label: "저장한 글 보기", onClick: () => router.push("/saved") },
      });
      return;
    }
    if (result.status === "signed_out") {
      setState({ kind: "signed_out" });
      toast("로그인하면 변환한 글을 저장할 수 있습니다.", {
        action: { label: "로그인", onClick: () => router.push(`/auth/login?next=${encodeURIComponent("/")}`) },
      });
      return;
    }
    setState({ kind: "ready", savedAt: state.savedAt });
    toast.error("저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
  }

  const previous = state.kind === "ready" ? state.savedAt : null;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="ml-auto max-sm:ml-0 max-sm:flex-1"
        disabled={state.kind === "checking" || state.kind === "saving" || state.kind === "saved"}
        onClick={save}
      >
        {state.kind === "saving" ? (
          <>
            <Loader2Icon data-icon="inline-start" className="animate-spin" />
            저장 중…
          </>
        ) : state.kind === "saved" ? (
          <>
            <BookmarkCheckIcon data-icon="inline-start" />
            저장됨
          </>
        ) : previous ? (
          <>
            <RefreshCwIcon data-icon="inline-start" />
            다시 저장
          </>
        ) : (
          <>
            <BookmarkIcon data-icon="inline-start" />
            저장
          </>
        )}
      </Button>
      {previous && (
        <p className="basis-full text-[13px] text-muted-foreground">
          {formatSavedDate(previous)}에 저장한 글입니다. 다시 저장하면 지금 변환한 내용으로 바뀌고 목록 맨 위로
          올라갑니다.
        </p>
      )}
    </>
  );
}
