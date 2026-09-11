// Hardcoded single-admin check for the narrow V1 /admin view. Keep this email
// in sync with the profiles_select_admin / routine_events_select_admin RLS
// policies in supabase/migrations/20260827230432_add_profiles_and_auth.sql —
// this constant and those policies are the two places that must agree.
export const ADMIN_EMAIL = "aavi.vaghasiya10@gmail.com";

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}
