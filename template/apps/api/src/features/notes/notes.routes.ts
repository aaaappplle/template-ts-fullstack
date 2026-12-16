import { ApiErrorSchema, CreateNoteSchema, NoteListSchema, NoteSchema } from "@app/contracts";
import type { Db } from "@app/db";
import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod";
import { createNotesRepository } from "./notes.repository";
import { createNotesService } from "./notes.service";

export const notesRoutes: FastifyPluginCallbackZod<{ db: Db }> = (app, { db }, done) => {
  const service = createNotesService(createNotesRepository(db));

  app.get("/", { schema: { response: { 200: NoteListSchema } } }, () => service.list());

  app.post(
    "/",
    { schema: { body: CreateNoteSchema, response: { 201: NoteSchema, 400: ApiErrorSchema } } },
    async (request, reply) => reply.code(201).send(await service.create(request.body)),
  );

  done();
};
