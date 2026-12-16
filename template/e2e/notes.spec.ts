import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("an empty list invites the first note, and a new note appears in the list", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("No notes yet. Add your first one above.")).toBeVisible();
  await expect(page).toHaveScreenshot("notes-empty.png");

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);

  await page.getByLabel("Title").fill("Plan the week");
  await page.getByRole("button", { name: "Add note" }).click();

  await expect(page.getByRole("listitem").filter({ hasText: "Plan the week" })).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("");
});
