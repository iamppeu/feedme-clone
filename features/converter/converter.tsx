"use client";

import { useRef, useState, type ReactNode } from "react";
import { AlertCircleIcon, FileCheckIcon, LinkIcon, Loader2Icon, SearchXIcon, XIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import {
  INVALID_URL_MESSAGE,
  parseHttpUrl,
  type Article,
  type ConvertResponse,
} from "@/lib/article";

import { ArticleCard } from "./article-card";
import type { PromptChoice } from "./handoff";

type View =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; article: Article; id: number }
  | { kind: "fetch_failed"; message: string }
  | { kind: "no_content" };

const NETWORK_ERROR = "변환 서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";

export function Converter({
  renderResultAction,
}: {
  /** Extra action for a converted article, composed by the page (e.g. save). */
  renderResultAction?: (article: Article) => ReactNode;
} = {}) {
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState(false);
  const [view, setView] = useState<View>({ kind: "idle" });
  const [promptChoice, setPromptChoice] = useState<PromptChoice | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const lastUrl = useRef("");
  const request = useRef<AbortController | null>(null);
  const resultId = useRef(0);

  const loading = view.kind === "loading";

  async function convert(value: string) {
    if (loading) return;
    if (!parseHttpUrl(value)) {
      setUrlError(true);
      inputRef.current?.focus();
      return;
    }
    setUrlError(false);
    lastUrl.current = value.trim();
    setView({ kind: "loading" });

    const controller = new AbortController();
    request.current = controller;
    let next: View;
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: lastUrl.current }),
        signal: controller.signal,
      });
      const data = (await res.json()) as ConvertResponse;
      if (data.status === "ok") {
        next = { kind: "result", article: data.article, id: ++resultId.current };
      } else if (data.status === "no_content") {
        next = { kind: "no_content" };
      } else {
        next = { kind: "fetch_failed", message: data.message };
      }
    } catch {
      if (controller.signal.aborted) return;
      next = { kind: "fetch_failed", message: NETWORK_ERROR };
    }
    if (request.current !== controller) return;
    request.current = null;
    setView(next);
  }

  function clearAll() {
    request.current?.abort();
    request.current = null;
    setUrl("");
    setUrlError(false);
    setView({ kind: "idle" });
    setPromptChoice(null);
    setCustomPrompt("");
    inputRef.current?.focus();
  }

  const showClear = url !== "" || view.kind !== "idle";

  return (
    <>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void convert(url);
        }}
      >
        <Field data-invalid={urlError || undefined}>
          <FieldLabel htmlFor="url">페이지 URL</FieldLabel>
          <div className="flex gap-2 max-sm:flex-col">
            <InputGroup className="h-10 flex-1 bg-background">
              <InputGroupAddon>
                <LinkIcon />
              </InputGroupAddon>
              <InputGroupInput
                ref={inputRef}
                id="url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                placeholder="https://example.com/article"
                value={url}
                readOnly={loading}
                aria-invalid={urlError || undefined}
                aria-describedby={urlError ? "url-error" : undefined}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (urlError) setUrlError(false);
                }}
              />
              {showClear && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label="지우기" title="지우기" onClick={clearAll}>
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
            <Button type="submit" size="lg" className="px-4.5" disabled={loading}>
              {loading && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              {loading ? "변환 중…" : "변환하기"}
            </Button>
          </div>
          {urlError && <FieldError id="url-error">{INVALID_URL_MESSAGE}</FieldError>}
        </Field>
      </form>

      {view.kind === "idle" && (
        <Empty className="mt-6 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileCheckIcon />
            </EmptyMedia>
            <EmptyTitle>변환한 본문이 여기에 나옵니다</EmptyTitle>
            <EmptyDescription>
              블로그 글, 문서, 뉴스 기사처럼 본문이 있는 페이지라면 대부분 변환할 수 있습니다.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {view.kind === "loading" && (
        <Card className="mt-6 gap-0 py-0" aria-busy="true" aria-label="변환 중">
          <div className="flex flex-col gap-3 px-6 pt-5 pb-7">
            <Skeleton className="h-3.5 w-[38%]" />
            <Skeleton className="h-6.5 w-[78%]" />
            <Skeleton className="h-3.5 w-[26%]" />
          </div>
          <div className="flex gap-2 border-y bg-muted/60 px-6 py-3.5">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-28" />
          </div>
          <div className="flex flex-col gap-3 px-6 pt-5 pb-7">
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5 w-[94%]" />
            <Skeleton className="h-3.5 w-[88%]" />
            <Skeleton className="h-3.5 w-[60%]" />
          </div>
        </Card>
      )}

      {view.kind === "result" && (
        <ArticleCard
          key={view.id}
          article={view.article}
          promptChoice={promptChoice}
          customPrompt={customPrompt}
          onPromptChoiceChange={(choice) => {
            setPromptChoice(choice);
            if (choice !== "custom") setCustomPrompt("");
          }}
          onCustomPromptChange={setCustomPrompt}
          exportAction={renderResultAction?.(view.article)}
        />
      )}

      {view.kind === "fetch_failed" && (
        <Empty className="mt-6 border">
          <Alert variant="destructive" className="max-w-[520px]">
            <AlertCircleIcon />
            <AlertTitle>페이지를 가져오지 못했습니다</AlertTitle>
            <AlertDescription>{view.message}</AlertDescription>
          </Alert>
          <EmptyContent>
            <Button variant="outline" onClick={() => void convert(lastUrl.current)}>
              다시 시도
            </Button>
          </EmptyContent>
        </Empty>
      )}

      {view.kind === "no_content" && (
        <Empty className="mt-6 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>본문을 찾지 못했습니다</EmptyTitle>
            <EmptyDescription>
              페이지가 JavaScript로만 내용을 그리거나 로그인이 필요한 경우일 수 있습니다. 다른
              URL로 다시 시도해 보세요.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </>
  );
}
