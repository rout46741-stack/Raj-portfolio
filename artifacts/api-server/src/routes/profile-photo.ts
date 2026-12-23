import { timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { readPortfolioAsset, writePortfolioAsset } from "../lib/portfolio-storage";

const router: IRouter = Router();
const dataDirectory = process.env.PORTFOLIO_DATA_DIR ?? path.resolve(process.cwd(), "data");
const photoPath = process.env.PROFILE_PHOTO_PATH ?? path.join(dataDirectory, "profile-photo.jpg");
const defaultPhotoPath = path.resolve(process.cwd(), "artifacts/portfolio/public/me.jpeg");

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    res.status(503).json({ error: "Profile photo editing is not configured on the server." });
    return;
  }

  const provided = req.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length || !timingSafeEqual(providedBuffer, expectedBuffer)) {
    res.status(401).json({ error: "Admin key is missing or invalid." });
    return;
  }
  next();
}

router.get("/profile-photo", async (_req, res) => {
  try {
    const stored = await readPortfolioAsset("profile-photo");
    if (stored) {
      res.type(stored.contentType).set("Cache-Control", "no-cache").send(stored.data);
      return;
    }
    if (process.env.DATABASE_URL) {
      res.type("jpeg").set("Cache-Control", "no-cache").send(await readFile(defaultPhotoPath));
      return;
    }
    const photo = await readFile(photoPath).catch(() => readFile(defaultPhotoPath));
    res.type(photoPath.endsWith(".png") ? "png" : "jpeg").set("Cache-Control", "no-cache").send(photo);
  } catch {
    res.status(404).json({ error: "Profile photo not found." });
  }
});

router.put("/admin/profile-photo", requireAdmin, async (req, res) => {
  const image = req.body?.image;
  const match = typeof image === "string" && image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) {
    res.status(400).json({ error: "Upload a valid JPEG profile photo." });
    return;
  }

  try {
    const bytes = Buffer.from(match[1], "base64");
    if (bytes.length === 0 || bytes.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: "Profile photo must be smaller than 3 MB." });
      return;
    }
    if (process.env.DATABASE_URL) await writePortfolioAsset("profile-photo", bytes, "image/jpeg");
    else {
      await mkdir(path.dirname(photoPath), { recursive: true });
      await writeFile(photoPath, bytes);
    }
    res.json({ success: true, photoUrl: "/api/profile-photo" });
  } catch (error) {
    req.log.error({ err: error }, "Failed to save profile photo");
    res.status(500).json({ error: "Could not save the profile photo." });
  }
});

export default router;
