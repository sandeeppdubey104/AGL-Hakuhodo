import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { dedupe: ["graphql"] },
  server: { deps: { inline: ["graphql"] } },
  test: { environment: "node", isolate: false, coverage: { reporter: ["text", "html"] } },
});
