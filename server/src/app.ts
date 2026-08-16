import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { expressMiddleware } from "@as-integrations/express4";
import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import type { AppConfig } from "./config/config.js";
import type { Logger } from "./infrastructure/logging/logger.js";
import { createSchema, type GraphQLContext, type GraphQLDependencies } from "./presentation/graphql/schema.js";

export async function createHttpApp(config: AppConfig, dependencies: GraphQLDependencies, logger: Logger) {
  const app = express();
  const httpServer = createServer(app);
  const apollo = new ApolloServer<GraphQLContext>({
    schema: createSchema(dependencies),
    introspection: config.ENABLE_GRAPHQL_PLAYGROUND,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
    formatError: (formatted, error) => {
      const originalError = (error as { originalError?: unknown }).originalError;
      logger.error({ event: "graphql_error", error: originalError ?? error }, "GraphQL request failed");
      return config.NODE_ENV === "production" && formatted.extensions?.code === "INTERNAL_SERVER_ERROR"
        ? { message: "Internal server error", extensions: { code: "INTERNAL_SERVER_ERROR" } }
        : formatted;
    },
  });
  await apollo.start();

  app.get("/health", (_request, response) => response.json({ status: "ok" }));
  app.use("/graphql", cors(), express.json({ limit: "1mb" }), expressMiddleware(apollo, {
    context: async ({ req }) => ({
      ingestionApiKey: req.header("x-ingestion-api-key"),
      expectedIngestionApiKey: config.INGESTION_API_KEY,
    }),
  }));
  return { app, httpServer, apollo };
}
