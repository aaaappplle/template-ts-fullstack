import { z } from "zod";

export const NoteSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(200),
  body: z.string().max(10_000),
  createdAt: z.iso.datetime({ offset: true }),
});
export type Note = z.infer<typeof NoteSchema>;

export const CreateNoteSchema = NoteSchema.pick({ title: true, body: true });
export type CreateNote = z.infer<typeof CreateNoteSchema>;

export const NoteListSchema = z.array(NoteSchema);
