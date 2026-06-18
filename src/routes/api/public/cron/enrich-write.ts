import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Write sink for off-Worker enrichment. Apple 403s the Worker's egress IP, so
// the iTunes lookups run in GitHub Actions (an unblocked IP); that job POSTs the
// resolved rows here, and the Worker — which holds the service_role key — does
// the privileged band_tracks upsert. Gated by a shared ENRICH_TOKEN so the
// endpoint can't be used to write arbitrary rows.

type EnrichRow = {
  band_name: string;
  artist_name: string | null;
  store_url: string | null;
  preview_urls: string[];
  artwork_url: string | null;
};

function isRow(x: unknown): x is EnrichRow {
  if (!x || typeof x !== "object") return false;
  const r = x as Record<string, unknown>;
  return (
    typeof r.band_name === "string" &&
    r.band_name.length > 0 &&
    Array.isArray(r.preview_urls) &&
    r.preview_urls.every((u) => typeof u === "string")
  );
}

// Constant-ish-time string compare to avoid leaking the token via timing.
function tokenMatches(provided: string, expected: string): boolean {
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < provided.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export const Route = createFileRoute("/api/public/cron/enrich-write")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env.ENRICH_TOKEN;
        if (!expected) {
          // Fail closed: no token configured means nobody can write.
          return Response.json({ ok: false, error: "endpoint not configured" }, { status: 503 });
        }
        const auth = request.headers.get("authorization") ?? "";
        const provided = auth.startsWith("Bearer ") ? auth.slice(7) : "";
        if (!provided || !tokenMatches(provided, expected)) {
          return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "invalid JSON" }, { status: 400 });
        }
        const rows = (body as { rows?: unknown })?.rows;
        if (!Array.isArray(rows) || !rows.every(isRow)) {
          return Response.json({ ok: false, error: "bad payload" }, { status: 400 });
        }
        if (rows.length === 0) return Response.json({ ok: true, written: 0 });
        if (rows.length > 200) {
          return Response.json({ ok: false, error: "too many rows (max 200)" }, { status: 413 });
        }

        const now = new Date().toISOString();
        const { error } = await supabaseAdmin.from("band_tracks").upsert(
          (rows as EnrichRow[]).map((r) => ({
            band_name: r.band_name,
            artist_name: r.artist_name,
            store_url: r.store_url,
            preview_urls: r.preview_urls,
            artwork_url: r.artwork_url,
            checked_at: now,
          })),
        );
        if (error) {
          return Response.json({ ok: false, error: error.message }, { status: 500 });
        }
        return Response.json({ ok: true, written: rows.length });
      },
    },
  },
});
