import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "ERP / Student ID" }).fill("P12345");
  await page.getByRole("checkbox", { name: /I agree to share/ }).check();
  await page.getByRole("button", { name: "Enter the study" }).click();
});

const mode = (page: import("@playwright/test").Page) =>
  page.getByRole("combobox", { name: "Mode", exact: true });
const ask = async (
  page: import("@playwright/test").Page,
  prompt = "Help me plan my day",
) => {
  await page.getByRole("textbox", { name: "Message Emotive" }).fill(prompt);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toHaveCount(0);
};

test("stressed mode progressively discloses a smaller step and lets the user control pace", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "One thing at a time." }),
  ).toBeVisible();
  await expect(page.getByRole("complementary")).toHaveCount(0);
  await ask(page);
  await expect(
    page.getByRole("heading", { name: "Choose your priorities" }),
  ).toBeVisible();
  await expect(
    page.getByText("Set aside a 25-minute block", { exact: false }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Make this smaller" }).click();
  await expect(
    page.getByText("Write the name of one task you want to finish.", {
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Done. Next small step", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Make room to focus" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Done. Next small step", exact: true })
    .click();
  await page.getByRole("button", { name: "Done for now" }).click();
  await expect(
    page.getByRole("heading", { name: "You made a start." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Revisit the steps" }).click();
  await expect(
    page.getByRole("heading", { name: "Choose your priorities" }),
  ).toBeVisible();
});

test("confused mode has navigable explanations, examples and comprehension feedback", async ({
  page,
}) => {
  await page.goto("/");
  await mode(page).selectOption("Confused");
  await expect(
    page.getByRole("complementary", { name: "Learning roadmap" }),
  ).toBeVisible();
  await ask(page);
  await page.getByRole("tab", { name: "Show an example" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("9:00");
  await page.getByRole("tab", { name: "Show an example" }).press("ArrowLeft");
  await expect(
    page.getByRole("tab", { name: "Explanation", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page
    .getByRole("tab", { name: "Explanation", exact: true })
    .press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Show an example" }),
  ).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Explanation", exact: true }).click();
  await page.getByRole("button", { name: "Plain language off" }).click();
  await expect(page.getByRole("tabpanel")).toContainText(
    "Write the name of one task",
  );
  await page.getByRole("button", { name: "Not quite yet" }).click();
  await expect(page.getByRole("status")).toContainText("No problem");
  await expect(
    page.getByRole("tab", { name: "Show an example" }),
  ).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Got it. Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "Make room to focus" }),
  ).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: "Understanding progress" }),
  ).toHaveAttribute("value", "1");
  await page.getByRole("button", { name: /Choose your priorities/ }).click();
  await expect(
    page.getByRole("heading", { name: "Choose your priorities" }),
  ).toBeVisible();
});

test("happy mode branches into ideas and saves a collection across questions", async ({
  page,
}) => {
  await page.goto("/");
  await mode(page).selectOption("Happy");
  await expect(page.locator(".discovery-bento")).toBeVisible();
  await page.getByRole("button", { name: /Start with a spark/ }).click();
  await expect(
    page.getByRole("heading", { name: "Three directions. Your call." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Explore this idea", exact: true })
    .first()
    .click();
  await expect(page.locator(".expanded-idea")).toContainText(
    "The quick experiment",
  );
  await page
    .getByRole("button", { name: "Save The quick experiment", exact: true })
    .click();
  await page.getByRole("button", { name: /Saved ideas/ }).click();
  await expect(page.locator(".saved-grid")).toContainText(
    "The quick experiment",
  );
  await ask(page, "Help me write an email");
  await expect(
    page.getByRole("heading", { name: "Three directions. Your call." }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Saved ideas/ }).click();
  await expect(page.locator(".saved-grid")).toContainText(
    "The quick experiment",
  );
  await page
    .getByRole("button", { name: "Remove The quick experiment", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "A home for your next good idea." }),
  ).toBeVisible();
});

test("mode switching changes structure, preserves task and never infers emotion", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await ask(page, "I am happy. Help me plan my day");
  await expect(mode(page)).toHaveValue("Stressed");
  await page.getByRole("button", { name: "Make this smaller" }).click();
  await mode(page).selectOption("Confused");
  await expect(
    page.getByRole("heading", { name: "Let’s make it clear." }),
  ).toBeVisible();
  await expect(page.locator(".guide-heading")).toContainText(
    "I am happy. Help me plan my day",
  );
  await mode(page).selectOption("Happy");
  await expect(page.locator(".direction-grid")).toBeVisible();
  await mode(page).selectOption("Stressed");
  await expect(
    page.getByRole("button", { name: "Show the original step" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Conversation history" }).click();
  await expect(
    page.getByRole("region", { name: "Conversation history" }),
  ).toContainText("I am happy. Help me plan my day");
  await page.getByRole("button", { name: "New conversation" }).click();
  await expect(
    page.getByRole("heading", { name: "One thing at a time." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("all three structures and their responses fit mobile width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  for (const emotion of ["Stressed", "Confused", "Happy"]) {
    await mode(page).selectOption(emotion);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("textbox", { name: "Message Emotive" }),
    ).toBeVisible();
    await ask(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
