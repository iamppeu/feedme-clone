"use client";

import { useState, type ReactNode } from "react";

import type { Article } from "@/lib/article";

import { ArticleCard } from "./article-card";
import type { PromptChoice } from "./handoff";

// A standalone article card that keeps its own prompt choice, for pages that
// show an article outside the converter (e.g. a saved article).
export function ArticleView({
  article,
  exportAction,
  sourceHref,
  extraMeta,
}: {
  article: Article;
  exportAction?: ReactNode;
  sourceHref?: string;
  extraMeta?: string;
}) {
  const [promptChoice, setPromptChoice] = useState<PromptChoice | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");

  return (
    <ArticleCard
      article={article}
      promptChoice={promptChoice}
      customPrompt={customPrompt}
      onPromptChoiceChange={(choice) => {
        setPromptChoice(choice);
        if (choice !== "custom") setCustomPrompt("");
      }}
      onCustomPromptChange={setCustomPrompt}
      exportAction={exportAction}
      sourceHref={sourceHref}
      extraMeta={extraMeta}
    />
  );
}
