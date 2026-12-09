import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/features/profile";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    redirect("/auth/login?next=/settings");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", userId)
    .single();
  if (error) {
    throw error;
  }

  return (
    <main className="mx-auto w-full max-w-sm px-4 pt-6 pb-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium tracking-normal">설정</CardTitle>
          <CardDescription>프로필의 표시 이름을 바꿀 수 있습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm email={profile.email} displayName={profile.display_name} />
        </CardContent>
      </Card>
    </main>
  );
}
