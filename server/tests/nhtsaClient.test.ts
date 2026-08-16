import { describe, expect, it, vi } from "vitest";
import { ExternalApiError, XmlParseError } from "../src/domain/errors.js";
import { NhtsaClient } from "../src/infrastructure/nhtsa/NhtsaClient.js";
import { makesXml } from "./fixtures.js";
import { logger, testConfig } from "./helpers.js";

describe("NhtsaClient", () => {
  it("uses a mocked external API and transforms its XML", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(makesXml, { status: 200 }));
    const result = await new NhtsaClient(testConfig, logger, fetcher).getAllMakes();
    expect(result).toHaveLength(2);
    expect(fetcher).toHaveBeenCalledWith(testConfig.NHTSA_MAKES_URL, expect.objectContaining({ headers: { accept: "application/xml" } }));
  });

  it("classifies HTTP failures after bounded retries", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("unavailable", { status: 503 }));
    await expect(new NhtsaClient(testConfig, logger, fetcher).getAllMakes()).rejects.toBeInstanceOf(ExternalApiError);
  });

  it("does not hide malformed XML errors inside transformation output", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("<bad>", { status: 200 }));
    await expect(new NhtsaClient(testConfig, logger, fetcher).getAllMakes()).rejects.toBeInstanceOf(XmlParseError);
    expect(fetcher).toHaveBeenCalledOnce();
  });
});
