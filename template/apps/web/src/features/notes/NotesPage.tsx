import type { Note } from "@app/contracts";
import { Button, TextField } from "@app/ui";
import { useEffect, useState, type FormEvent } from "react";
import { formatNoteDate } from "./format";
import { createNote, listNotes } from "./notes.api";
import "./notes.css";

type LoadState =
  { status: "loading" } | { status: "error"; message: string } | { status: "ready"; notes: Note[] };

export function NotesPage() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string>();

  useEffect(() => {
    listNotes().then(
      (notes) => setState({ status: "ready", notes }),
      (error: unknown) => setState({ status: "error", message: String(error) }),
    );
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(undefined);
    try {
      const note = await createNote({ title, body: "" });
      setTitle("");
      setState((current) =>
        current.status === "ready" ? { status: "ready", notes: [note, ...current.notes] } : current,
      );
    } catch (error) {
      setFormError(error instanceof Error ? error.message : String(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="notes" aria-labelledby="notes-heading">
      <h2 id="notes-heading" className="notes__heading">
        Your notes
      </h2>
      <form className="notes__form" onSubmit={(event) => void onSubmit(event)}>
        <TextField
          label="Title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={formError}
          required
        />
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Add note"}
        </Button>
      </form>

      {state.status === "loading" && <p className="notes__status">Loading notes...</p>}
      {state.status === "error" && (
        <p className="notes__status" role="alert">
          Could not load notes: {state.message}
        </p>
      )}
      {state.status === "ready" && state.notes.length === 0 && (
        <p className="notes__status">No notes yet. Add your first one above.</p>
      )}
      {state.status === "ready" && state.notes.length > 0 && (
        <ul className="notes__list">
          {state.notes.map((note) => (
            <li key={note.id} className="notes__item">
              <span>{note.title}</span>
              <time dateTime={note.createdAt}>{formatNoteDate(note.createdAt)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
