import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { csvToRows } from "../src/lib/research";

async function signIn(page: import("@playwright/test").Page, erp = "p12345") {
  await page.goto("/");
  await page.getByRole("textbox", { name: "ERP / Student ID" }).fill(erp);
  await page.getByRole("checkbox", { name: /I agree to share/ }).check();
  await page.getByRole("button", { name: "Enter the study" }).click();
  await expect(
    page.getByRole("combobox", { name: "Mode", exact: true }),
  ).toBeVisible();
}
async function review(
  page: import("@playwright/test").Page,
  mode: "Stressed" | "Confused" | "Happy",
  comment = "This mode made it easier to find my next action.",
) {
  await page
    .getByRole("combobox", { name: "Mode", exact: true })
    .selectOption(mode);
  await page
    .getByRole("button", { name: /Give mode feedback|Edit mode feedback/ })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("combobox", { name: "How were you actually feeling?" })
    .selectOption("Confused");
  await dialog
    .getByRole("combobox", { name: "How did your task go?" })
    .selectOption("partly");
  for (const question of await dialog.locator(".rating-question").all())
    await question.getByText("4", { exact: true }).click();
  await dialog
    .getByRole("combobox", { name: "Which feature helped most?" })
    .selectOption(
      mode === "Stressed"
        ? "smaller_action"
        : mode === "Confused"
          ? "examples"
          : "saved_ideas",
    );
  await dialog
    .getByRole("textbox", { name: /Why did this mode work/ })
    .fill(comment);
  await dialog
    .getByRole("button", { name: /Save feedback|Update feedback/ })
    .click();
}

test("ERP sign-in resumes saved feedback and edits update rather than duplicate a mode", async ({
  page,
}) => {
  await signIn(page);
  await review(page, "Stressed");
  await expect(page.getByText("1/3 reviewed")).toBeVisible();
  await page.reload();
  await expect(page.getByText("1/3 reviewed")).toBeVisible();
  await review(
    page,
    "Stressed",
    "Updated feedback: the smaller action helped most.",
  );
  await expect(page.getByText("1/3 reviewed")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(
    page.getByRole("heading", { name: "Start with your ERP." }),
  ).toBeVisible();
  await signIn(page, "P12345");
  await expect(page.getByText("1/3 reviewed")).toBeVisible();
  await page.getByRole("button", { name: "Finish & download" }).click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my response CSV" }).click();
  const file = await event;
  const rows = csvToRows(await readFile((await file.path())!, "utf8"));
  expect(rows).toHaveLength(1);
  expect(rows[0].erp).toBe("P12345");
  expect(rows[0].comment).toContain("Updated feedback");
  await expect(page.getByRole("status")).toContainText(
    "Send the downloaded CSV",
  );
});

test("participant file carries all evaluations and researcher merges repeated files into one CSV", async ({
  page,
}) => {
  await signIn(page, "001234");
  await page
    .getByRole("textbox", { name: "Message Emotive" })
    .fill("Help me plan my day. PRIVATE_CHAT_ZEBRA");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByRole("button", { name: "Make this smaller" }).click();
  await review(page, "Stressed", "The smaller action helped me start.");
  await page.getByRole("button", { name: "Finish & download" }).click();
  const partialEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my response CSV" }).click();
  const partialPath = (await (await partialEvent).path())!;
  await page.getByRole("button", { name: "Close download" }).click();
  await review(page, "Confused", "The example made the task much clearer.");
  await review(page, "Happy", "I liked being able to save an idea.");
  await expect(page.getByRole("dialog")).toContainText("3 of 3 modes reviewed");
  await page
    .getByRole("combobox", { name: "Which mode would you choose overall?" })
    .selectOption("Confused");
  await page
    .getByRole("textbox", { name: /What made you choose it/ })
    .fill("The walkthrough and examples were clearest.");
  const finalEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my response CSV" }).click();
  const finalPath = (await (await finalEvent).path())!;
  const csv = await readFile(finalPath, "utf8");
  const rows = csvToRows(csv);
  expect(rows).toHaveLength(3);
  expect(csv).not.toContain("PRIVATE_CHAT_ZEBRA");
  expect(rows.every((row) => row.overallPreference === "Confused")).toBe(true);
  const stress = rows.find((row) => row.mode === "Stressed")!;
  expect(stress.reportedEmotion).toBe("Confused");
  expect(stress.metrics.counts.prompt_sent).toBe(1);
  expect(stress.metrics.counts.smaller_step).toBe(1);
  await page.goto("/researcher");
  await page
    .getByLabel("Participant response CSV files")
    .setInputFiles([finalPath, partialPath, finalPath]);
  await expect(page.getByRole("status")).toContainText("3 files imported");
  await expect(page.locator(".response-overview tbody tr")).toHaveCount(1);
  await expect(page.locator(".response-overview tbody")).toContainText(
    "001234",
  );
  await expect(page.locator(".response-overview tbody")).toContainText(
    "Confused",
  );
  const combinedEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download combined CSV" }).click();
  const combined = csvToRows(
    await readFile((await (await combinedEvent).path())!, "utf8"),
  );
  expect(combined).toHaveLength(3);
  expect(combined.every((row) => row.overallPreference === "Confused")).toBe(
    true,
  );
});

test("mobile sign-in, feedback, and file collection stay within the viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Give mode feedback" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Close feedback" }).click();
  await page.goto("/researcher");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("button", { name: "Download combined CSV" }),
  ).toBeDisabled();
});

test("invalid imports and unavailable browser storage report errors without pretending to collect remotely", async ({
  page,
}) => {
  await page.goto("/researcher");
  await page
    .getByLabel("Participant response CSV files")
    .setInputFiles({
      name: "unrelated.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("name,feedback\nSomeone,hello"),
    });
  await expect(page.getByRole("alert")).toContainText(
    "not an Emotive response CSV",
  );
  await expect(
    page.getByRole("button", { name: "Download combined CSV" }),
  ).toBeDisabled();
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    };
  });
  await signIn(page);
  await expect(page.getByRole("alert")).toContainText(
    "download your CSV before leaving",
  );
  await review(page, "Stressed");
  await page.getByRole("button", { name: "Finish & download" }).click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my response CSV" }).click();
  expect((await event).suggestedFilename()).toMatch(/emotive-P12345/);
});
