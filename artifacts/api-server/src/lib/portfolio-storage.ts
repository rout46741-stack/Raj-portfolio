import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";

const dataDirectory = process.env.PORTFOLIO_DATA_DIR ?? path.resolve(process.cwd(), "data");
const database = process.env.DATABASE_URL ? await import("@workspace/db") : null;

export async function readPortfolioJson(key: string, filePath: string) {
  if (database) {
    const [row] = await database.db
      .select({ value: database.portfolioStateTable.value })
      .from(database.portfolioStateTable)
      .where(eq(database.portfolioStateTable.key, key));
    return row?.value ?? null;
  }

  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writePortfolioJson(key: string, filePath: string, value: unknown) {
  if (database) {
    await database.db
      .insert(database.portfolioStateTable)
      .values({ key, value })
      .onConflictDoUpdate({
        target: database.portfolioStateTable.key,
        set: { value, updatedAt: new Date() },
      });
    return;
  }

  await mkdir(dataDirectory, { recursive: true });
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function readPortfolioAsset(key: string) {
  if (!database) return null;
  const [asset] = await database.db
    .select({ data: database.portfolioAssetsTable.data, contentType: database.portfolioAssetsTable.contentType })
    .from(database.portfolioAssetsTable)
    .where(eq(database.portfolioAssetsTable.key, key));
  return asset ?? null;
}

export async function writePortfolioAsset(key: string, data: Buffer, contentType: string) {
  if (!database) throw new Error("Database asset storage is unavailable.");
  await database.db
    .insert(database.portfolioAssetsTable)
    .values({ key, data, contentType })
    .onConflictDoUpdate({
      target: database.portfolioAssetsTable.key,
      set: { data, contentType, updatedAt: new Date() },
    });
}

export async function readLocalPortfolioAsset(filePath: string) {
  return readFile(filePath);
}

export async function writeLocalPortfolioAsset(filePath: string, data: Buffer) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, data);
}

export async function seedLegacyPortfolioStorage() {
  if (!database) return;

  const legacyJsonFiles = [
    ["content", path.join(dataDirectory, "portfolio-content.json")],
    ["projects", path.join(dataDirectory, "portfolio-projects.json")],
  ] as const;

  for (const [key, filePath] of legacyJsonFiles) {
    const [existing] = await database.db
      .select({ key: database.portfolioStateTable.key })
      .from(database.portfolioStateTable)
      .where(eq(database.portfolioStateTable.key, key));
    if (existing) continue;

    try {
      const value = JSON.parse(await readFile(filePath, "utf8"));
      await database.db.insert(database.portfolioStateTable).values({ key, value }).onConflictDoNothing();
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  const legacyAssets: Array<{ key: string; filePath: string; contentType: string }> = [
    { key: "profile-photo", filePath: path.join(dataDirectory, "profile-photo.jpg"), contentType: "image/jpeg" },
  ];
  try {
    const imageNames = await readdir(path.join(dataDirectory, "service-images"));
    for (const imageName of imageNames) {
      const match = imageName.match(/^([a-zA-Z0-9_-]{1,80})\.jpg$/);
      if (match) legacyAssets.push({ key: `service:${match[1]}`, filePath: path.join(dataDirectory, "service-images", imageName), contentType: "image/jpeg" });
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  for (const asset of legacyAssets) {
    const [existing] = await database.db
      .select({ key: database.portfolioAssetsTable.key })
      .from(database.portfolioAssetsTable)
      .where(eq(database.portfolioAssetsTable.key, asset.key));
    if (existing) continue;
    try {
      const data = await readFile(asset.filePath);
      await database.db.insert(database.portfolioAssetsTable).values({ ...asset, data }).onConflictDoNothing();
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
}
