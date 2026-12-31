import { expect, test } from "@playwright/test";
import { createListing, createUser, login, logout, unique } from "./helpers";

test("US-07–10 admin rejects a listing, then publishes the corrected one", async ({
  page,
}) => {
  const advertiser = await createUser("ADVERTISER");
  const admin = await createUser("ADMIN");
  const exactAddress = unique("Zasebna ulica");
  const listing = await createListing(advertiser.id, {
    status: "PENDING_REVIEW",
    exactAddress,
  });
  const newTitle = unique("Popravljeno stanovanje");
  const reason = "Dopolnite naslov oglasa.";

  await login(page, admin);
  await page.goto("/pregled");
  await page.getByRole("link").filter({ hasText: listing.title }).click();
  await page.getByRole("button", { name: "Zavrni oglas" }).click();
  await page.getByLabel("Razlog zavrnitve").fill(reason);
  await page.getByRole("button", { name: "Potrdi zavrnitev" }).click();
  await expect(page.getByText("Zavrnjeno", { exact: true }).first()).toBeVisible();
  await logout(page);

  await login(page, advertiser);
  await page.goto(`/oglasi/${listing.id}/uredi`);
  await expect(page.getByText(reason)).toBeVisible();
  await page.getByLabel("Naslov", { exact: true }).fill(newTitle);
  await page.getByRole("button", { name: "Oddaj v pregled" }).click();
  await expect(page).toHaveURL(/\/nepremicnine\//);
  await logout(page);

  await login(page, admin);
  await page.goto("/pregled");
  await page.getByRole("link").filter({ hasText: newTitle }).click();
  await page.getByRole("button", { name: "Odobri objavo" }).click();
  await page.getByRole("button", { name: "Potrdi objavo" }).click();
  await expect(page.getByText("Objavljen", { exact: true }).first()).toBeVisible();
  await logout(page);

  await page.goto(`/nepremicnine/${listing.id}`);
  await expect(
    page.getByRole("heading", { name: newTitle, exact: true }),
  ).toBeVisible();
  await expect(page.getByText(exactAddress)).toHaveCount(0);
});
