"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type UpdateDisplayNameState = { status: "idle" | "saved" | "error"; message?: string };

const MAX_DISPLAY_NAME_LENGTH = 50;

export async function updateDisplayName(
  _prev: UpdateDisplayNameState,
  formData: FormData,
): Promise<UpdateDisplayNameState> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    return { status: "error", message: "로그인이 필요합니다." };
  }

  const raw = String(formData.get("display_name") ?? "").trim();
  if (raw.length > MAX_DISPLAY_NAME_LENGTH) {
    return { status: "error", message: `표시 이름은 ${MAX_DISPLAY_NAME_LENGTH}자 이하로 입력해 주세요.` };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: raw === "" ? null : raw })
    .eq("id", userId);
  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/settings");
  return { status: "saved", message: "저장했습니다." };
}
