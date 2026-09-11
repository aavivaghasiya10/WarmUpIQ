"use client";

import { useState } from "react";
import { Button } from "~/components/ui/button";
import { createClient } from "~/lib/supabase/client";

export function GoogleSignInButton() {
  const [isPending, setIsPending] = useState(false);

  async function handleClick() {
    setIsPending(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        // Always show Google's account chooser instead of silently reusing
        // whichever Google account is already active on this device.
        queryParams: { prompt: "select_account" },
      },
    });
    // signInWithOAuth navigates the browser away on success; isPending is
    // only reset if it fails to redirect at all.
    setIsPending(false);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full border-input"
      onClick={handleClick}
      disabled={isPending}
    >
      Continue with Google
    </Button>
  );
}
