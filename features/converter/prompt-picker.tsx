"use client";

import { PencilIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { PROMPT_PRESETS, type PromptChoice } from "./handoff";

const chipClass =
  "h-7.5 rounded-full border border-border bg-background px-3 text-[13px] hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";

export function PromptPicker({
  choice,
  customText,
  onChoiceChange,
  onCustomTextChange,
}: {
  choice: PromptChoice | null;
  customText: string;
  onChoiceChange: (choice: PromptChoice | null) => void;
  onCustomTextChange: (text: string) => void;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span id="prompt-label" className="mr-0.5 text-[13px] font-medium text-muted-foreground">
          프롬프트
        </span>
        <ToggleGroup
          aria-labelledby="prompt-label"
          className="flex-wrap"
          spacing={1.5}
          value={choice ? [choice] : []}
          onValueChange={(value) =>
            onChoiceChange((value[0] as PromptChoice | undefined) ?? null)
          }
        >
          {PROMPT_PRESETS.map((preset) => (
            <ToggleGroupItem key={preset.id} value={preset.id} className={chipClass}>
              {preset.label}
            </ToggleGroupItem>
          ))}
          <ToggleGroupItem value="custom" className={chipClass}>
            <PencilIcon />
            직접 입력
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {choice === "custom" && (
        <Input
          autoFocus
          aria-label="직접 입력한 프롬프트"
          placeholder="예: 이 글에서 실무에 바로 쓸 수 있는 팁만 뽑아줘"
          value={customText}
          onChange={(e) => onCustomTextChange(e.target.value)}
          className="bg-background"
        />
      )}
    </>
  );
}
