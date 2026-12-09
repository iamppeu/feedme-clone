"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { updateDisplayName, type UpdateDisplayNameState } from "./actions";

const initialState: UpdateDisplayNameState = { status: "idle" };

export function ProfileForm({ email, displayName }: { email: string; displayName: string | null }) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" type="email" value={email} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display_name">표시 이름</Label>
        <Input
          id="display_name"
          name="display_name"
          maxLength={50}
          defaultValue={displayName ?? ""}
          placeholder="다른 사람에게 보일 이름"
        />
      </div>
      {state.message && (
        <p
          role="status"
          className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
        >
          {state.message}
        </p>
      )}
      <Button type="submit" className="self-start" disabled={isPending}>
        {isPending ? "저장 중..." : "저장"}
      </Button>
    </form>
  );
}
