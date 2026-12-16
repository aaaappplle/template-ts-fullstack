import type { CreateNote, Note } from "@app/contracts";
import { describe, expect, it } from "vitest";
import { DomainError } from "../../shared/errors";
import type { NotesRepository } from "./notes.repository";
import { createNotesService } from "./notes.service";

function fakeRepository(): NotesRepository & { created: CreateNote[] } {
  const created: CreateNote[] = [];
  return {
    created,
    list: () => Promise.resolve([]),
    create(input): Promise<Note> {
      created.push(input);
      return Promise.resolve({
        id: "00000000-0000-4000-8000-000000000000",
        createdAt: "2026-01-01T00:00:00.000Z",
        ...input,
      });
    },
  };
}

describe("notes service", () => {
  it("trims the title and body before saving", async () => {
    const repository = fakeRepository();
    await createNotesService(repository).create({ title: "  Plan  ", body: " Draft " });
    expect(repository.created).toEqual([{ title: "Plan", body: "Draft" }]);
  });

  it("rejects a title that is only whitespace", async () => {
    const service = createNotesService(fakeRepository());
    await expect(service.create({ title: "   ", body: "" })).rejects.toBeInstanceOf(DomainError);
  });
});
