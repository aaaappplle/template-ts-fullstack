import {
  ApiErrorSchema,
  NoteListSchema,
  NoteSchema,
  type CreateNote,
  type Note,
} from "@app/contracts";

async function readError(response: Response): Promise<Error> {
  const parsed = ApiErrorSchema.safeParse(await response.json().catch(() => null));
  return new Error(parsed.success ? parsed.data.message : `Request failed (${response.status})`);
}

export async function listNotes(): Promise<Note[]> {
  const response = await fetch("/api/notes");
  if (!response.ok) throw await readError(response);
  return NoteListSchema.parse(await response.json());
}

export async function createNote(input: CreateNote): Promise<Note> {
  const response = await fetch("/api/notes", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await readError(response);
  return NoteSchema.parse(await response.json());
}
