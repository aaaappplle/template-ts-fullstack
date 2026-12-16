import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("an empty list invites the first note, and a new note appears in the list", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("No notes yet. Add your first one above.")).toBeVisible();
  // Baselines exist only for Linux, where CI makes them (docs/decisions.md). Windows and
  // macOS draw text differently, so they skip this comparison and run the other checks.
  if (process.platform === "linux") {
    await expect(page).toHaveScreenshot("notes-empty.png");
  }

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);

  await page.getByLabel("Title").fill("Plan the week");
  await page.getByRole("button", { name: "Add note" }).click();

  await expect(page.getByRole("listitem").filter({ hasText: "Plan the week" })).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("");
});

test("while the list loads, the form waits for it", async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("/api/notes", async (route) => {
    await released;
    await route.continue();
  });

  await page.goto("/");
  await expect(page.getByText("Loading notes...")).toBeVisible();
  await expect(page.getByLabel("Title")).toBeDisabled();

  release();
  await expect(page.getByText("Loading notes...")).toBeHidden();
  await expect(page.getByLabel("Title")).toBeEnabled();
});

test("a failed load shows why, and the form stays closed", async ({ page }) => {
  await page.route("/api/notes", (route) =>
    route.fulfill({ status: 500, json: { message: "Database unavailable" } }),
  );

  await page.goto("/");
  await expect(page.getByRole("alert")).toHaveText("Could not load notes: Database unavailable");
  await expect(page.getByLabel("Title")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Add note" })).toBeDisabled();
});
