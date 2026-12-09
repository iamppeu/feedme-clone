"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CheckIcon,
  ClipboardCheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Article } from "@/lib/article";

import {
  LLM_SERVICES,
  buildPayload,
  markdownFileName,
  planHandoff,
  resolvePrompt,
  type LlmService,
  type PromptChoice,
} from "./handoff";
import { MarkdownBody } from "./markdown-body";
import { PromptPicker } from "./prompt-picker";

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
}

export function ArticleCard({
  article,
  promptChoice,
  customPrompt,
  onPromptChoiceChange,
  onCustomPromptChange,
  exportAction,
  sourceHref,
  extraMeta,
}: {
  article: Article;
  /** Rendered at the end of the copy/download row, e.g. save or delete. */
  exportAction?: ReactNode;
  /** When set, the domain links to the original page in a new tab. */
  sourceHref?: string;
  /** Extra text after the length badge, e.g. the saved date. */
  extraMeta?: string;
  promptChoice: PromptChoice | null;
  customPrompt: string;
  onPromptChoiceChange: (choice: PromptChoice | null) => void;
  onCustomPromptChange: (text: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [pasteNotice, setPasteNotice] = useState<{ name: string; length: number } | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const date = formatDate(article.published);

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(article.markdown);
    } catch {
      toast.error("클립보드에 복사하지 못했습니다.");
      return;
    }
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1800);
  }

  function downloadMarkdown() {
    const fileName = markdownFileName(article.title, article.domain);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([article.markdown], { type: "text/markdown;charset=utf-8" }),
    );
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success(`${fileName} 파일을 저장했습니다.`);
  }

  async function openInLlm(service: LlmService) {
    const { name } = LLM_SERVICES[service];
    const payload = buildPayload(resolvePrompt(promptChoice, customPrompt), article.markdown);
    const plan = planHandoff(service, payload);

    if (plan.mode === "link") {
      window.open(plan.url, "_blank", "noopener,noreferrer");
      setPasteNotice(null);
      toast.success(`${name} 새 대화를 열었습니다. 입력창에 내용이 채워져 있습니다.`);
      return;
    }

    try {
      await navigator.clipboard.writeText(plan.payload);
    } catch {
      toast.error("클립보드에 복사하지 못했습니다. 다시 눌러 주세요.");
      return;
    }
    window.open(plan.url, "_blank", "noopener,noreferrer");
    setPasteNotice({ name, length: plan.payload.length });
  }

  return (
    <Card className="mt-6 gap-0 overflow-hidden py-0" aria-label="변환 결과">
      <header className="flex flex-col gap-2 px-6 pt-5 pb-4 max-sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
          <span
            aria-hidden
            className="grid size-4 flex-none place-items-center rounded border bg-muted text-[9px] font-semibold uppercase"
          >
            {article.domain[0]}
          </span>
          {sourceHref ? (
            <a
              href={sourceHref}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate underline decoration-border underline-offset-3 hover:text-foreground"
            >
              {article.domain}
            </a>
          ) : (
            <span className="truncate">{article.domain}</span>
          )}
        </div>
        <h2 className="text-[22px] leading-tight font-semibold tracking-tight text-pretty wrap-anywhere max-sm:text-[19px]">
          {article.title}
        </h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground">
          {article.author && (
            <span data-testid="article-author">
              by <span className="font-medium text-foreground">{article.author}</span>
            </span>
          )}
          {date && <span>{date}</span>}
          <Badge variant="secondary">{article.markdown.length.toLocaleString("ko-KR")}자</Badge>
          {extraMeta && <span>{extraMeta}</span>}
        </div>
      </header>

      <div className="flex flex-col gap-3 border-y bg-muted/60 px-6 py-3.5 max-sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={copyMarkdown} className="max-sm:flex-1">
            {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
            {copied ? "복사됨" : "복사하기"}
          </Button>
          <Button variant="outline" size="sm" onClick={downloadMarkdown} className="max-sm:flex-1">
            <DownloadIcon data-icon="inline-start" />
            .md 다운로드
          </Button>
          {exportAction}
        </div>

        <PromptPicker
          choice={promptChoice}
          customText={customPrompt}
          onChoiceChange={onPromptChoiceChange}
          onCustomTextChange={onCustomPromptChange}
        />

        <div className="flex flex-wrap items-center gap-2 max-sm:flex-col max-sm:items-stretch">
          {(Object.keys(LLM_SERVICES) as LlmService[]).map((service) => (
            <Button key={service} size="sm" onClick={() => openInLlm(service)}>
              <ExternalLinkIcon data-icon="inline-start" />
              {LLM_SERVICES[service].name}로 열기
            </Button>
          ))}
          <span className="text-[13px] text-muted-foreground">
            프롬프트를 고르면 본문 앞에 붙여서 보냅니다.
          </span>
        </div>

        {pasteNotice && (
          <Alert role="status">
            <ClipboardCheckIcon />
            <AlertTitle>{pasteNotice.name}를 열고 내용을 클립보드에 복사했습니다</AlertTitle>
            <AlertDescription>
              본문이 길어({pasteNotice.length.toLocaleString("ko-KR")}자) 링크로 넘기지 않았습니다.
              새 탭의 입력창에 붙여넣어 주세요.
            </AlertDescription>
            <AlertAction>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="안내 닫기"
                onClick={() => setPasteNotice(null)}
              >
                <XIcon />
              </Button>
            </AlertAction>
          </Alert>
        )}
      </div>

      <MarkdownBody markdown={article.markdown} />
    </Card>
  );
}
