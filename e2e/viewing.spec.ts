import { expect, test } from "@playwright/test";
import { createListing, createUser, login, logout, unique } from "./helpers";

test("US-12–18 seeker books a viewing and the advertiser confirms it", async ({
  page,
}) => {
  const advertiser = await createUser("ADVERTISER");
  const seeker = await createUser("SEEKER");
  const exactAddress = unique("Zasebna ulica");
  const listing = await createListing(advertiser.id, { exactAddress });
  const listingUrl = `/nepremicnine/${listing.id}`;
  const message = "Zanima me tudi parkirno mesto.";

  await login(page, advertiser);
  await page.goto(listingUrl);
  await page.getByLabel("Začetek (Europe/Ljubljana)").fill("2099-01-15T10:00");
  await page.getByLabel("Konec (Europe/Ljubljana)").fill("2099-01-15T11:00");
  await page.getByRole("button", { name: "Dodaj termin" }).click();
  await expect(page.getByText("Termin je dodan.")).toBeVisible();
  await logout(page);

  await login(page, seeker);
  await page.goto(listingUrl);
  await page.getByRole("radio", { name: "15. januar 2099" }).check();
  await page.getByLabel("Sporočilo oglaševalcu").fill(message);
  await page.getByRole("button", { name: "Zahtevaj ogled" }).click();
  await expect(page.getByText("Zahteva je oddana")).toBeVisible();
  await page.goto("/moji-ogledi");
  await page.reload();
  const viewing = page.getByRole("article").filter({ hasText: listing.title });
  await expect(viewing).toContainText("V čakanju");
  await expect(page.getByText(exactAddress)).toHaveCount(0);
  await logout(page);

  await login(page, advertiser);
  await page.goto(listingUrl);
  await expect(page.getByText(message)).toBeVisible();
  await page.getByRole("button", { name: "Potrdi ogled" }).click();
  await page.getByRole("button", { name: "Potrdi zahtevo" }).click();
  await expect(page.getByText("Odločitev je shranjena.")).toBeVisible();
  await logout(page);

  await login(page, seeker);
  await page.goto("/moji-ogledi");
  await expect(viewing).toContainText("Potrjeno");
  await expect(viewing).toContainText(exactAddress);
});
