import { defineConfig, mergeConfig, loadEnv, type UserConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import viteReact from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";

// Previously built on @lovable.dev/vite-tanstack-config. Replaced with the
// equivalent plain-Vite config (same plugins, same options) so the app no
// longer depends on Lovable's platform or packages for anything.
//
// The nitro plugin (cloudflare-module preset) is the piece that actually
// produces a deployable Worker — dist/server/wrangler.json + dist/client
// assets, wired up by .github/workflows/deploy.yml. Lovable's wrapper only
// ever enabled this inside its own hosted sandbox (silently, via an env-var
// check), which is why `git push` alone never deployed anything — Lovable's
// own backend was doing this build+deploy step out of band. Build-only, same
// as upstream: it must not run during `vite dev`.
export default defineConfig(({ mode, command }) => {
  const loadedEnv = loadEnv(mode, process.cwd(), "VITE_");
  const envDefine: Record<string, string> = {};
  for (const [key, value] of Object.entries(loadedEnv)) {
    envDefine[`import.meta.env.${key}`] = JSON.stringify(value);
  }

  const config: UserConfig = {
    define: envDefine,
    // Match the build's CSS pipeline in dev. Vite uses PostCSS in dev and only
    // runs Lightning CSS at build, so build-time transforms (e.g. collapsing a
    // hand-written `-webkit-backdrop-filter` to the prefixed form Chrome ignores)
    // break the built/static output while the dev preview looks fine. Running
    // Lightning CSS in both keeps the preview honest.
    css: { transformer: "lightningcss" },
    resolve: {
      alias: {
        "@": `${process.cwd()}/src`,
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      tanstackStart({
        importProtection: {
          behavior: "error",
          client: {
            files: ["**/server/**"],
            specifiers: ["server-only"],
          },
        },
        server: { entry: "server" },
      }),
      viteReact(),
      ...(command === "build"
        ? [
            nitro({
              preset: "cloudflare-module",
              output: { dir: "dist", serverDir: "dist/server", publicDir: "dist/client" },
              cloudflare: { nodeCompat: true, deployConfig: true },
            }),
          ]
        : []),
    ],
  };

  return mergeConfig(
    { server: { host: "::", port: 8080 } },
    mergeConfig(config, {
      server: {
        watch: { awaitWriteFinish: { stabilityThreshold: 1000, pollInterval: 100 } },
      },
    }),
  );
});
