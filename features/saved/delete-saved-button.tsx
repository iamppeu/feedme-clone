"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import { deleteSavedArticle } from "./actions";

// Delete with confirmation. `compact` is the list's icon button; the detail
// page uses the labelled button and returns to the list afterwards.
export function DeleteSavedButton({
  id,
  title,
  compact = false,
  afterDeletePath,
}: {
  id: string;
  title: string;
  compact?: boolean;
  afterDeletePath?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    const result = await deleteSavedArticle(id).catch(() => ({ status: "error" as const }));
    setPending(false);
    if (result.status !== "deleted") {
      toast.error("삭제하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
      return;
    }
    setOpen(false);
    toast.success("저장한 글을 삭제했습니다.");
    if (afterDeletePath) router.push(afterDeletePath);
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          compact ? (
            <Button variant="ghost" size="icon-sm" aria-label={`${title} 삭제`} title="삭제" />
          ) : (
            <Button variant="destructive" size="sm" className="ml-auto max-sm:ml-0 max-sm:flex-1" />
          )
        }
      >
        <Trash2Icon data-icon={compact ? undefined : "inline-start"} />
        {!compact && "삭제"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>저장한 글을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            “{title}”을(를) 목록에서 지웁니다. 지운 글은 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={pending} onClick={confirm}>
            {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
            삭제
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
