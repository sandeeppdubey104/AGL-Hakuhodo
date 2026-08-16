import { XMLParser, XMLValidator } from "fast-xml-parser";
import { XmlParseError } from "../../domain/errors.js";

const parser = new XMLParser({ trimValues: true, parseTagValue: false });

export function parseXml(xml: string): Record<string, unknown> {
  const validation = XMLValidator.validate(xml);
  if (validation !== true) throw new XmlParseError(`Malformed XML: ${validation.err.msg}`);

  try {
    const parsed: unknown = parser.parse(xml);
    if (!parsed || typeof parsed !== "object") throw new Error("XML did not produce an object");
    return parsed as Record<string, unknown>;
  } catch (error) {
    if (error instanceof XmlParseError) throw error;
    throw new XmlParseError("Unable to parse XML response", error);
  }
}
