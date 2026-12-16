import swagger from "@fastify/swagger";
import type { Db } from "@app/db";
import Fastify, { type FastifyError } from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { notesRoutes } from "./features/notes/notes.routes";
import { DomainError } from "./shared/errors";

export interface AppOptions {
  db: Db;
  logger?: boolean;
}

export async function buildApp({ db, logger = false }: AppOptions) {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error instanceof DomainError) {
      return reply.code(400).send({ message: error.message });
    }
    if (error.validation) {
      return reply.code(400).send({ message: error.message });
    }
    // Fastify's own client errors, such as malformed JSON or an unsupported content type.
    if (error.statusCode !== undefined && error.statusCode >= 400 && error.statusCode < 500) {
      return reply.code(error.statusCode).send({ message: error.message });
    }
    app.log.error(error);
    return reply.code(500).send({ message: "Internal server error" });
  });

  await app.register(swagger, {
    openapi: { info: { title: "API", version: "0.1.0" } },
    transform: jsonSchemaTransform,
  });

  app.get("/api/health", { schema: { hide: true } }, () => ({ status: "ok" }));
  app.get("/api/openapi.json", { schema: { hide: true } }, () => app.swagger());
  await app.register(notesRoutes, { prefix: "/api/notes", db });

  return app;
}
