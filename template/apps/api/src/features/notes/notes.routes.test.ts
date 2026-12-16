import { ApiErrorSchema, NoteListSchema, NoteSchema } from "@app/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestApp, type TestApp } from "../../test/test-app";

describe("notes routes", () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  it("creates a note and lists it", async () => {
    const created = await t.app.inject({
      method: "POST",
      url: "/api/notes",
      payload: { title: "First", body: "Hello" },
    });
    expect(created.statusCode).toBe(201);
    const note = NoteSchema.parse(created.json());

    const listed = await t.app.inject({ method: "GET", url: "/api/notes" });
    expect(NoteListSchema.parse(listed.json())).toEqual([note]);
  });

  it("answers 400 when the body breaks the contract", async () => {
    const response = await t.app.inject({
      method: "POST",
      url: "/api/notes",
      payload: { body: "" },
    });
    expect(response.statusCode).toBe(400);
  });

  it("answers 400 in the error format when the JSON is malformed", async () => {
    const response = await t.app.inject({
      method: "POST",
      url: "/api/notes",
      headers: { "content-type": "application/json" },
      payload: '{"title":',
    });
    expect(response.statusCode).toBe(400);
    expect(ApiErrorSchema.safeParse(response.json()).success).toBe(true);
  });

  it("answers 400 with the rule's message when a domain rule fails", async () => {
    const response = await t.app.inject({
      method: "POST",
      url: "/api/notes",
      payload: { title: "   ", body: "" },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ message: "A note needs a title." });
  });
});
