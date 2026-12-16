import type { CreateNote, Note } from "@app/contracts";
import { DomainError } from "../../shared/errors";
import type { NotesRepository } from "./notes.repository";

export interface NotesService {
  list(): Promise<Note[]>;
  create(input: CreateNote): Promise<Note>;
}

export function createNotesService(repository: NotesRepository): NotesService {
  return {
    list: () => repository.list(),
    async create(input) {
      const title = input.title.trim();
      if (title === "") {
        throw new DomainError("A note needs a title.");
      }
      return repository.create({ title, body: input.body.trim() });
    },
  };
}
