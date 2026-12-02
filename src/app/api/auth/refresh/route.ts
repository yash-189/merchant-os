import { clearSession, refreshSession } from "@/lib/session";

// The browser can't read the refresh cookie, so it asks here.

export async function POST() {
  const session = await refreshSession();
  if (!session) {
    await clearSession();
    return new Response(null, { status: 401 });
  }
  return new Response(null, { status: 204 });
}

export async function DELETE() {
  await clearSession();
  return new Response(null, { status: 204 });
}
