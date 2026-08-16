import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config/config.js";

describe("loadConfig", () => {
  it("provides safe development defaults", () => {
    expect(loadConfig({})).toMatchObject({ PORT: 4000, HTTP_RETRIES: 3, INGESTION_CONCURRENCY: 5 });
  });

  it("fails startup for unsafe configuration", () => {
    expect(() => loadConfig({ PORT: "0", INGESTION_CONCURRENCY: "500" })).toThrow("Invalid configuration");
  });
});
