import { expect, test } from "@playwright/test";
import { createListing, createUser, unique } from "./helpers";

test("US-10–11, F09 visitor filters listings and compares two", async ({
  page,
}) => {
  const { id } = await createUser("ADVERTISER");
  const city = unique("Kraj");
  const cheap = await createListing(id, { city, price: 150000, areaM2: 50 });
  const larger = await createListing(id, { city, price: 200000, areaM2: 80 });
  const expensive = await createListing(id, { city, price: 900000 });

  await page.goto("/nepremicnine");
  await page.getByLabel("Kraj", { exact: true }).fill(city);
  await page.getByRole("button", { name: "Išči", exact: true }).click();
  await expect(page.getByRole("heading", { name: expensive.title })).toBeVisible();
  await page.getByLabel("Cena do (€)").fill("250000");
  await page.getByRole("button", { name: "Išči", exact: true }).click();
  await expect(page.getByRole("heading", { name: expensive.title })).toHaveCount(0);

  await page.getByLabel(`Primerjaj: ${cheap.title}`).check();
  await page.getByLabel(`Primerjaj: ${larger.title}`).check();
  await page.getByRole("button", { name: "Primerjaj", exact: true }).click();
  const comparison = page.getByRole("dialog");
  await expect(
    comparison.getByRole("row").filter({ hasText: "Cena na m²" }),
  ).toHaveText(/3000,00\s€2500,00\s€/);

  await comparison.getByRole("link", { name: larger.title }).click();
  await expect(
    page.getByRole("heading", { name: larger.title, exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/200\.000,00\s€/).first()).toBeVisible();
});
