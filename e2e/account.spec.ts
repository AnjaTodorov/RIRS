import { expect, test } from "@playwright/test";
import { login, logout, unique } from "./helpers";

test("US-01–03 visitor registers, signs in and updates the profile", async ({
  page,
}) => {
  const username = unique("e2e");
  const user = { email: `${username}@example.com`, password: "e2e-Domora-2026" };

  await page.goto("/registracija");
  await page.getByRole("radio", { name: "Iščem nepremičnino" }).check();
  for (const [label, value] of [
    ["Ime", "Nika"],
    ["Priimek", "Novak"],
    ["Uporabniško ime", username],
    ["Telefonska številka", "040 111 222"],
    ["E-poštni naslov", user.email],
    ["Geslo", user.password],
  ])
    await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Ustvari račun" }).click();
  await expect(
    page.getByRole("heading", { name: "Vaš račun je pripravljen." }),
  ).toBeVisible();

  await login(page, user);
  await page.goto("/profil");
  const firstName = page.getByLabel("Ime", { exact: true });
  await expect(firstName).toHaveValue("Nika");
  await firstName.fill("Nina");
  await page.getByRole("button", { name: "Shrani spremembe" }).click();
  await expect(page.getByText("Profil je posodobljen.")).toBeVisible();
  await page.reload();
  await expect(firstName).toHaveValue("Nina");

  await logout(page);
  await page.goto("/profil");
  await expect(
    page.getByRole("heading", { name: "Prijavite se v Domoro" }),
  ).toBeVisible();
});
