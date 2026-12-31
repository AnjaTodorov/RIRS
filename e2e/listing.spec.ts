import { expect, test } from "@playwright/test";
import { createUser, login, logout, unique } from "./helpers";

test("US-04–06 advertiser drafts a listing and submits it for review", async ({
  page,
}) => {
  const title = unique("Svetlo stanovanje");
  const city = unique("Kraj");
  await login(page, await createUser("ADVERTISER"));
  await page.goto("/moji-oglasi");
  await page.getByRole("button", { name: "+ Nov oglas", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Urejanje oglasa" }),
  ).toBeVisible();

  for (const [label, value] of [
    ["Naslov", title],
    ["Opis", "Prostorno stanovanje z veliko naravne svetlobe."],
    ["Kraj", city],
    ["Javna lokacija", "Maribor, Tabor"],
    ["Natančen naslov", "Zasebna ulica 1"],
    ["Vrsta nepremičnine", "Stanovanje"],
    ["Cena (€)", "180000"],
    ["Površina (m²)", "75"],
  ])
    await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByLabel("Namen", { exact: true }).selectOption("SALE");
  await page
    .getByLabel("Dodaj fotografijo", { exact: true })
    .setInputFiles("frontend/public/assets/interior.webp");
  await expect(page.getByText("Fotografije so naložene.")).toBeVisible();
  await page.getByRole("button", { name: "Shrani osnutek" }).click();
  await expect(page.getByText("Osnutek je shranjen.")).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Naslov", { exact: true })).toHaveValue(title);
  await expect(
    page.getByRole("button", { name: "Odstrani fotografijo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Oddaj v pregled" }).click();
  await expect(page).toHaveURL(/\/nepremicnine\//);
  await page.goto("/moji-oglasi");
  await expect(page.getByRole("row").filter({ hasText: title })).toContainText(
    "V pregledu",
  );

  await logout(page);
  await page.goto(`/nepremicnine?city=${city}`);
  await expect(
    page.getByRole("heading", { name: "Tokrat brez zadetkov." }),
  ).toBeVisible();
});
