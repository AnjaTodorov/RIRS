import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { PrismaClient, type Prisma } from "@prisma/client";
import { API_URL, DATABASE_URL } from "./env";

const db = new PrismaClient({ datasourceUrl: DATABASE_URL });
const password = "e2e-Domora-2026";

export const unique = (prefix: string) =>
  `${prefix}-${randomUUID().slice(0, 8)}`;

export async function createUser(role: "SEEKER" | "ADVERTISER" | "ADMIN") {
  const username = unique("e2e");
  const email = `${username}@example.com`;
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      firstName: "Test",
      lastName: "Uporabnik",
      username,
      phoneNumber: "040 000 000",
      email,
      password,
      role: role === "ADMIN" ? "SEEKER" : role,
    }),
  });
  expect(response.status, await response.text()).toBe(201);
  // Registration as ADMIN is forbidden, so the role changes in the database.
  const { id } = await db.profile.update({ where: { username }, data: { role } });
  return { id, email, password };
}

export function createListing(
  advertiserId: string,
  data: Partial<Prisma.PropertyUncheckedCreateInput>,
) {
  return db.property.create({
    data: {
      advertiserId,
      title: unique("Stanovanje"),
      description: "Prostorno stanovanje z veliko naravne svetlobe.",
      city: "Maribor",
      publicLocation: "Maribor, Tabor",
      exactAddress: "Zasebna ulica 1",
      propertyType: "Stanovanje",
      listingType: "SALE",
      price: 180000,
      areaM2: 75,
      status: "PUBLISHED",
      ...data,
    },
  });
}

export async function login(
  page: Page,
  user: { email: string; password: string },
) {
  await page.goto("/prijava");
  await page.getByLabel("E-poštni naslov", { exact: true }).fill(user.email);
  await page.getByLabel("Geslo", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Prijava", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Odjava", exact: true }),
  ).toBeVisible();
}

// Tests switch roles on the same page, so one video shows the whole flow.
export async function logout(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Odjava", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Prijava", exact: true }),
  ).toBeVisible();
}
