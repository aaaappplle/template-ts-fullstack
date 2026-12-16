import type { CreateNote, Note } from "@app/contracts";
import { type Db, notes } from "@app/db";
import { desc } from "drizzle-orm";

export interface NotesRepository {
  list(): Promise<Note[]>;
  create(input: CreateNote): Promise<Note>;
}

type NoteRow = typeof notes.$inferSelect;

function toNote(row: NoteRow): Note {
  return { id: row.id, title: row.title, body: row.body, createdAt: row.createdAt.toISOString() };
}

export function createNotesRepository(db: Db): NotesRepository {
  return {
    async list() {
      const rows = await db.select().from(notes).orderBy(desc(notes.createdAt));
      return rows.map(toNote);
    },
    async create(input) {
      const [row] = await db.insert(notes).values(input).returning();
      if (!row) {
        throw new Error("Insert returned no row");
      }
      return toNote(row);
    },
  };
}
