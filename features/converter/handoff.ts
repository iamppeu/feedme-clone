export type LlmService = "chatgpt" | "claude";

export const LLM_SERVICES: Record<
  LlmService,
  { name: string; linkBase: string; newChatUrl: string }
> = {
  chatgpt: {
    name: "ChatGPT",
    linkBase: "https://chatgpt.com/?q=",
    newChatUrl: "https://chatgpt.com/",
  },
  claude: {
    name: "Claude",
    linkBase: "https://claude.ai/new?q=",
    newChatUrl: "https://claude.ai/new",
  },
};

/** Payloads longer than this go through the clipboard instead of `?q=`. */
export const LINK_LIMIT = 6000;

export const PROMPT_PRESETS = [
  { id: "summary", label: "요약해줘", text: "이 글을 핵심만 요약해줘." },
  {
    id: "translate",
    label: "한국어로 번역해줘",
    text: "이 글을 자연스러운 한국어로 번역해줘.",
  },
  {
    id: "explain",
    label: "쉽게 설명해줘",
    text: "이 글을 처음 보는 사람도 이해할 수 있게 쉽게 설명해줘.",
  },
] as const;

export type PromptChoice = (typeof PROMPT_PRESETS)[number]["id"] | "custom";

export function resolvePrompt(
  choice: PromptChoice | null,
  customText: string,
): string {
  if (!choice) return "";
  if (choice === "custom") return customText.trim();
  return PROMPT_PRESETS.find((p) => p.id === choice)?.text ?? "";
}

/** Prompt, blank line, then Markdown. Without a prompt, Markdown only. */
export function buildPayload(prompt: string, markdown: string): string {
  return prompt ? `${prompt}\n\n${markdown}` : markdown;
}

export type HandoffPlan =
  | { mode: "link"; url: string }
  | { mode: "clipboard"; url: string; payload: string };

export function planHandoff(service: LlmService, payload: string): HandoffPlan {
  const target = LLM_SERVICES[service];
  if (payload.length <= LINK_LIMIT) {
    return { mode: "link", url: target.linkBase + encodeURIComponent(payload) };
  }
  return { mode: "clipboard", url: target.newChatUrl, payload };
}

/** File name from the page title, falling back to the domain. */
export function markdownFileName(title: string, domain: string): string {
  const base = (title.trim() || domain)
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 100)
    .replace(/^[.-]+|[.-]+$/g, "");
  return `${base || domain || "article"}.md`;
}
