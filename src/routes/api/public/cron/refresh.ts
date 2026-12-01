import { createFileRoute } from "@tanstack/react-router";
import { runRefresh } from "@/lib/refresh.server";

// TEMP DIAGNOSTIC — full error serialization instead of just .message.
function serialize(e: unknown): string {
  try {
    return JSON.stringify(e, Object.getOwnPropertyNames(e as object));
  } catch {
    return String(e);
  }
}

export const Route = createFileRoute("/api/public/cron/refresh")({
  server: {
    handlers: {
      POST: async () => {
        try {
          const result = await runRefresh();
          return Response.json(result);
        } catch (e) {
          console.error("refresh error:", e);
          return new Response(JSON.stringify({ ok: false, error: serialize(e) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
      GET: async () => {
        try {
          const result = await runRefresh();
          return Response.json(result);
        } catch (e) {
          return new Response(JSON.stringify({ ok: false, error: serialize(e) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
