import { expect, test, type Page } from "@playwright/test";

async function logIn(page: Page, username: string) {
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();
}

test("student1 logs in, books a slot and sees it in the list", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/); // the middleware sends visitors here
  await logIn(page, "student1");
  await expect(page).toHaveURL(/\/dashboard/);

  await page.getByLabel("Clinic slot").selectOption("3");
  await page.getByLabel("Reason for your visit").fill("Blurry vision in class");
  await page.getByRole("button", { name: "Book appointment" }).click();
  await expect(page.getByText("The clinic will confirm it soon")).toBeVisible();

  await page.reload(); // proves the API saved it and it is not only the optimistic copy
  const bookings = page.getByRole("list", { name: "My appointments" });
  await expect(bookings.getByText("Blurry vision in class")).toBeVisible();
  await expect(bookings.getByText("pending")).toBeVisible();
});

test("a slot that is already taken shows the API message", async ({ page }) => {
  await page.goto("/login");
  await logIn(page, "student1");
  await page.getByLabel("Clinic slot").selectOption("2");
  await page.getByLabel("Reason for your visit").fill("Fever since Monday");
  await page.getByRole("button", { name: "Book appointment" }).click();

  await expect(page.getByText("Slot already taken")).toBeVisible();
  await expect(page.getByRole("list", { name: "My appointments" }).getByText("Fever since Monday")).toBeHidden();
});

test("only staff can open /staff and confirm an appointment", async ({ page, request }) => {
  expect((await request.get("/api/staff/bookings")).status()).toBe(401);

  await page.goto("/login");
  await logIn(page, "student1");
  await expect(page).toHaveURL(/\/dashboard/);
  expect((await page.goto("/staff"))?.status()).toBe(403);
  expect((await page.request.get("/api/staff/bookings")).status()).toBe(403);

  await page.getByRole("button", { name: /Log out/ }).click();
  await page.getByRole("link", { name: "Log in" }).click();
  await logIn(page, "staff1");
  await expect(page).toHaveURL(/\/staff/);
  const row = page.getByRole("listitem").filter({ hasText: "Blurry vision in class" });
  await row.getByRole("button", { name: /Confirm/ }).click();
  await expect(row.getByText("confirmed")).toBeVisible();
});

test("an unknown slot shows the custom 404 with the footer", async ({ page }) => {
  expect((await page.goto("/resources/9999"))?.status()).toBe(404);
  await expect(page.getByText("We could not find that page")).toBeVisible();
  await expect(page.getByText("Usbah Saleem, FA23-BCS-143")).toBeVisible();
});
