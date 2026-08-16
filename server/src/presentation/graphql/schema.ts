import { buildSchema, GraphQLError, GraphQLObjectType } from "graphql";
import type { IngestionService } from "../../application/IngestionService.js";
import type { VehicleFilters, VehicleRepository } from "../../domain/vehicle.js";

export interface GraphQLContext { ingestionApiKey?: string; expectedIngestionApiKey?: string }
export interface GraphQLDependencies { repository: VehicleRepository; ingestion: IngestionService }

export const typeDefs = `#graphql
  "A vehicle category returned by NHTSA."
  type VehicleType {
    typeId: Int!
    name: String!
    isPrimary: Boolean
  }

  "A normalized vehicle manufacturer and its supported vehicle categories."
  type VehicleMake {
    makeId: Int!
    name: String!
    vehicleTypes: [VehicleType!]!
    source: String!
    ingestedAt: String!
  }

  "A paginated vehicle-make result."
  type VehicleMakePage {
    items: [VehicleMake!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  input VehicleFilterInput {
    makeId: Int
    "Case-insensitive manufacturer-name prefix."
    name: String
    "Case-insensitive vehicle-type prefix."
    vehicleType: String
  }

  type IngestionFailure { makeId: Int!, makeName: String!, message: String! }
  type IngestionReport {
    totalMakes: Int!
    enrichedMakes: Int!
    persistedMakes: Int!
    failures: [IngestionFailure!]!
    durationMs: Int!
  }

  type Query {
    "Query persisted vehicle makes. Limit is capped at 100."
    vehicleMakes(filter: VehicleFilterInput, limit: Int = 25, offset: Int = 0): VehicleMakePage!
    "Find one persisted manufacturer by its stable NHTSA ID."
    vehicleMake(makeId: Int!): VehicleMake
  }

  type Mutation {
    "Run an idempotent NHTSA ingestion. Requires x-ingestion-api-key when configured."
    ingestVehicles: IngestionReport!
  }
`;

export function createSchema({ repository, ingestion }: GraphQLDependencies) {
  const schema = buildSchema(typeDefs);
  const query = schema.getQueryType()!.getFields();
  const mutation = schema.getMutationType()!.getFields();
  const vehicleMakeType = schema.getType("VehicleMake") as GraphQLObjectType;

  vehicleMakeType.getFields().ingestedAt!.resolve = (make: { ingestedAt: Date }) => make.ingestedAt.toISOString();
  query.vehicleMakes!.resolve = (_root, args: { filter?: VehicleFilters; limit?: number; offset?: number }) => {
    const limit = Math.min(Math.max(args.limit ?? 25, 1), 100);
    const offset = Math.max(args.offset ?? 0, 0);
    return repository.find(args.filter ?? {}, { limit, offset });
  };
  query.vehicleMake!.resolve = (_root, args: { makeId: number }) => repository.findByMakeId(args.makeId);
  mutation.ingestVehicles!.resolve = (_root, _args, context: GraphQLContext) => {
    if (context.expectedIngestionApiKey && context.ingestionApiKey !== context.expectedIngestionApiKey) {
      throw new GraphQLError("Not authorized to run ingestion", { extensions: { code: "FORBIDDEN" } });
    }
    return ingestion.run();
  };
  return schema;
}
