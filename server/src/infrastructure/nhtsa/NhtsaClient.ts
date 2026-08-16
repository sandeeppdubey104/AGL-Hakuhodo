import type { AppConfig } from "../../config/config.js";
import { ExternalApiError } from "../../domain/errors.js";
import type { VehicleMake, VehicleType } from "../../domain/vehicle.js";
import type { Logger } from "../logging/logger.js";
import { parseXml } from "./xmlParser.js";
import { transformMakes, transformVehicleTypes } from "./transformers.js";

export interface VehicleSourceClient {
  getAllMakes(): Promise<VehicleMake[]>;
  getVehicleTypes(makeId: number): Promise<VehicleType[]>;
}

export class NhtsaClient implements VehicleSourceClient {
  constructor(private readonly config: AppConfig, private readonly logger: Logger, private readonly fetcher: typeof fetch = fetch) {}

  private async getXml(url: string): Promise<string> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= this.config.HTTP_RETRIES; attempt += 1) {
      try {
        const response = await this.fetcher(url, { headers: { accept: "application/xml" }, signal: AbortSignal.timeout(this.config.HTTP_TIMEOUT_MS) });
        if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
        return await response.text();
      } catch (error) {
        lastError = error;
        this.logger.warn({ event: "external_api_failure", url, attempt: attempt + 1, error }, "NHTSA request failed");
        if (attempt < this.config.HTTP_RETRIES) {
          const backoffMs = Math.min(250 * 2 ** attempt + Math.floor(Math.random() * 100), 5_000);
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
        }
      }
    }
    throw new ExternalApiError(`NHTSA request failed after ${this.config.HTTP_RETRIES + 1} attempts`, lastError);
  }

  private transform<T>(xml: string, url: string, transformer: (document: Record<string, unknown>) => T): T {
    try {
      return transformer(parseXml(xml));
    } catch (error) {
      this.logger.error({ event: "transformation_failure", url, error }, "NHTSA response could not be transformed");
      throw error;
    }
  }

  async getAllMakes() {
    const url = this.config.NHTSA_MAKES_URL;
    return this.transform(await this.getXml(url), url, transformMakes);
  }

  async getVehicleTypes(makeId: number) {
    const url = this.config.NHTSA_TYPES_URL_TEMPLATE.replace("{makeId}", String(makeId));
    return this.transform(await this.getXml(url), url, transformVehicleTypes);
  }
}
