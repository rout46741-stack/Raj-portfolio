import { timingSafeEqual } from "node:crypto";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { db, contactsTable, insertContactSchema } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import nodemailer from "nodemailer";

const router: IRouter = Router();

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    res.status(503).json({ error: "Admin inbox is not configured on the server." });
    return;
  }

  const provided = req.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  const valid = providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
  if (!valid) {
    res.status(401).json({ error: "Admin key is missing or invalid." });
    return;
  }
  next();
}

router.get("/admin/messages", requireAdmin, async (req, res) => {
  try {
    const rows = await db.select().from(contactsTable).orderBy(desc(contactsTable.createdAt));
    res.json(rows.map(({ id, name, email, subject, message, isRead, createdAt }) => ({
      id, name, email, subject: subject ?? "Portfolio contact", message,
      date: createdAt.toISOString(), read: isRead,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to load admin messages");
    res.status(500).json({ error: "Could not load messages." });
  }
});

router.patch("/admin/messages/:id/read", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1 || typeof req.body?.read !== "boolean") {
    res.status(400).json({ error: "A valid message ID and read status are required." });
    return;
  }
  try {
    const [updated] = await db.update(contactsTable).set({ isRead: req.body.read }).where(eq(contactsTable.id, id)).returning({ id: contactsTable.id });
    if (!updated) { res.status(404).json({ error: "Message not found." }); return; }
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err, id }, "Failed to update message status");
    res.status(500).json({ error: "Could not update message status." });
  }
});

router.delete("/admin/messages/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) { res.status(400).json({ error: "A valid message ID is required." }); return; }
  try {
    const [deleted] = await db.delete(contactsTable).where(eq(contactsTable.id, id)).returning({ id: contactsTable.id });
    if (!deleted) { res.status(404).json({ error: "Message not found." }); return; }
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err, id }, "Failed to delete message");
    res.status(500).json({ error: "Could not delete message." });
  }
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

function createTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

router.post("/contact", async (req, res) => {
  const parsed = insertContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", issues: parsed.error.issues });
    return;
  }

  const { name, email, phone, subject, message } = parsed.data;

  try {
    const [row] = await db.insert(contactsTable).values(parsed.data).returning({ id: contactsTable.id });
    req.log.info({ contactId: row.id }, "Contact message saved");

    const transporter = createTransporter();
    if (transporter) {
      const mailOptions = {
        from: `"Portfolio Contact" <${process.env.GMAIL_USER}>`,
        to: process.env.GMAIL_USER,
        replyTo: email,
        subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] New message from ${name}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9f9f9;border-radius:8px;">
            <h2 style="color:#ff6a00;margin-top:0;">New Portfolio Message</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:8px 0;color:#555;width:80px;font-weight:bold;">Name:</td><td style="padding:8px 0;">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px 0;color:#555;font-weight:bold;">Email:</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
              ${phone ? `<tr><td style="padding:8px 0;color:#555;font-weight:bold;">Phone:</td><td style="padding:8px 0;">${escapeHtml(phone)}</td></tr>` : ""}
              ${subject ? `<tr><td style="padding:8px 0;color:#555;font-weight:bold;">Subject:</td><td style="padding:8px 0;">${escapeHtml(subject)}</td></tr>` : ""}
            </table>
            <hr style="margin:16px 0;border:none;border-top:1px solid #ddd;" />
            <p style="color:#333;white-space:pre-wrap;line-height:1.6;">${escapeHtml(message)}</p>
            <hr style="margin:16px 0;border:none;border-top:1px solid #ddd;" />
            <p style="color:#999;font-size:12px;">Reply directly to this email to respond to ${name}.</p>
          </div>
        `,
      };
      try {
        await transporter.sendMail(mailOptions);
        req.log.info({ contactId: row.id }, "Contact email sent");
      } catch (mailErr) {
        req.log.error({ err: mailErr, contactId: row.id }, "Message saved, but email notification failed");
      }
    } else {
      req.log.warn("GMAIL_USER or GMAIL_APP_PASSWORD not set — email not sent");
    }

    res.json({ success: true, id: row.id });
  } catch (err) {
    req.log.error({ err }, "Failed to process contact message");
    res.status(500).json({ error: "Failed to save message. Please try again." });
  }
});

export default router;
