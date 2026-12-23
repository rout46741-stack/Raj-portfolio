import { timingSafeEqual } from "node:crypto";
import path from "node:path";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { readLocalPortfolioAsset, readPortfolioAsset, readPortfolioJson, writeLocalPortfolioAsset, writePortfolioAsset, writePortfolioJson } from "../lib/portfolio-storage";

const router: IRouter = Router();
const dataDirectory = process.env.PORTFOLIO_DATA_DIR ?? path.resolve(process.cwd(), "data");
const contentPath = path.join(dataDirectory, "portfolio-content.json");
const projectsPath = path.join(dataDirectory, "portfolio-projects.json");
const serviceImagesDirectory = path.join(dataDirectory, "service-images");

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    res.status(503).json({ error: "Admin editing is not configured on the server." });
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

router.get("/portfolio/content", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store").json({ content: await readPortfolioJson("content", contentPath) });
  } catch (error) {
    req.log.error({ err: error }, "Failed to read portfolio content");
    res.status(500).json({ error: "Could not load portfolio content." });
  }
});

router.put("/admin/portfolio/content", requireAdmin, async (req, res) => {
  if (!req.body?.hero || typeof req.body.hero !== "object" || !Array.isArray(req.body.services)) {
    res.status(400).json({ error: "Portfolio content is invalid." });
    return;
  }
  try {
    await writePortfolioJson("content", contentPath, req.body);
    res.json({ success: true });
  } catch (error) {
    req.log.error({ err: error }, "Failed to save portfolio content");
    res.status(500).json({ error: "Could not save portfolio content." });
  }
});

router.get("/service-images/:id", async (req, res) => {
  const id = String(req.params.id);
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) { res.status(400).json({ error: "Invalid service image ID." }); return; }
  try {
    const asset = await readPortfolioAsset(`service:${id}`);
    if (asset) {
      res.set("Cache-Control", "no-store").type(asset.contentType).send(asset.data);
      return;
    }
    if (process.env.DATABASE_URL) { res.status(404).end(); return; }
    res.set("Cache-Control", "no-store").type("jpeg").send(await readLocalPortfolioAsset(path.join(serviceImagesDirectory, `${id}.jpg`)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") { res.status(404).end(); return; }
    req.log.error({ err: error, id }, "Failed to read service image");
    res.status(500).json({ error: "Could not load the service image." });
  }
});

router.put("/admin/service-images/:id", requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const image = req.body?.image;
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id) || typeof image !== "string") { res.status(400).json({ error: "Service image is invalid." }); return; }
  const match = image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) { res.status(400).json({ error: "Upload a valid JPEG image." }); return; }
  const bytes = Buffer.from(match[1], "base64");
  if (!bytes.length || bytes.length > 3 * 1024 * 1024) { res.status(413).json({ error: "Service photos must be smaller than 3 MB." }); return; }
  try {
    if (process.env.DATABASE_URL) await writePortfolioAsset(`service:${id}`, bytes, "image/jpeg");
    else await writeLocalPortfolioAsset(path.join(serviceImagesDirectory, `${id}.jpg`), bytes);
    res.json({ imageUrl: `/api/service-images/${id}` });
  } catch (error) {
    req.log.error({ err: error }, "Failed to save service photo");
    res.status(500).json({ error: "Could not save the service photo." });
  }
});

router.get("/portfolio/projects", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store").json({ projects: await readPortfolioJson("projects", projectsPath) });
  } catch (error) {
    req.log.error({ err: error }, "Failed to read portfolio projects");
    res.status(500).json({ error: "Could not load portfolio projects." });
  }
});

router.put("/admin/portfolio/projects", requireAdmin, async (req, res) => {
  if (!Array.isArray(req.body?.projects)) {
    res.status(400).json({ error: "Project list is invalid." });
    return;
  }
  try {
    await writePortfolioJson("projects", projectsPath, req.body.projects);
    res.json({ success: true });
  } catch (error) {
    req.log.error({ err: error }, "Failed to save portfolio projects");
    res.status(500).json({ error: "Could not save portfolio projects." });
  }
});

export default router;
