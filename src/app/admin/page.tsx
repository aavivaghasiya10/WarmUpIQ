import { redirect } from "next/navigation";
import { Card, CardContent } from "~/components/ui/card";
import { isAdminEmail } from "~/lib/admin";
import { createClient } from "~/lib/supabase/server";

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  height_cm: number;
  weight_kg: number;
  created_at: string;
}

interface EventRow {
  id: number;
  user_id: string;
  source: string;
  created_at: string;
  // The FK on sport_id is a to-one relation, so PostgREST embeds a single
  // object at runtime — the untyped client just can't express that without
  // generated Database types, so we assert the real shape below.
  sports: { name: string } | null;
}

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!isAdminEmail(user.email)) redirect("/");

  const [{ data: profiles }, { data: events }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, email, height_cm, weight_kg, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("routine_generation_events")
      .select("id, user_id, source, created_at, sports(name)")
      .order("created_at", { ascending: false }),
  ]);

  const eventsByUser = new Map<string, EventRow[]>();
  for (const event of (events ?? []) as unknown as EventRow[]) {
    const list = eventsByUser.get(event.user_id) ?? [];
    list.push(event);
    eventsByUser.set(event.user_id, list);
  }

  const rows = (profiles ?? []) as ProfileRow[];

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Admin</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        {rows.length} signed-up {rows.length === 1 ? "user" : "users"}.
      </p>

      <div className="flex flex-col gap-4">
        {rows.map((profile) => {
          const userEvents = eventsByUser.get(profile.id) ?? [];
          return (
            <Card key={profile.id}>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{profile.name}</p>
                    <p className="text-muted-foreground text-sm">
                      {profile.email}
                    </p>
                  </div>
                  <div className="text-muted-foreground text-right text-sm">
                    <p>
                      {profile.height_cm} cm · {profile.weight_kg} kg
                    </p>
                    <p>
                      Joined {new Date(profile.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-sm font-medium">
                    Warm-ups ({userEvents.length})
                  </p>
                  {userEvents.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                      No warm-ups generated yet.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {userEvents.map((event) => (
                        <li
                          key={event.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span>{event.sports?.name ?? "Unknown sport"}</span>
                          <span className="text-muted-foreground">
                            {new Date(event.created_at).toLocaleString()}
                            {event.source === "ai" && " · AI"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
