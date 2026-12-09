"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    // The shared header is rendered by the root layout; refresh server UI.
    router.refresh();
  };

  return (
    <Button variant="ghost" size="sm" onClick={logout}>
      로그아웃
    </Button>
  );
}
