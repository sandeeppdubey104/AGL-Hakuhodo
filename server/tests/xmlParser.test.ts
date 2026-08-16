import { describe, expect, it } from "vitest";
import { XmlParseError } from "../src/domain/errors.js";
import { parseXml } from "../src/infrastructure/nhtsa/xmlParser.js";
import { makesXml } from "./fixtures.js";

describe("parseXml", () => {
  it("parses valid NHTSA XML", () => {
    expect(parseXml(makesXml)).toHaveProperty("Response.Results.AllVehicleMakes");
  });

  it("rejects malformed XML with a domain error", () => {
    expect(() => parseXml("<Response><Results></Response>")).toThrow(XmlParseError);
  });
});
