import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { Router, type IRouter } from "express";
import { requireAdmin } from "../lib/adminAuth";

const router: IRouter = Router();

export function resolveUploadsDir(): string {
  const cwd = process.cwd();
  const dir =
    path.basename(cwd) === "api-server"
      ? path.join(cwd, "uploads")
      : path.join(cwd, "artifacts", "api-server", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const VIDEO_MIME_TO_EXT: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/x-m4v": ".m4v",
  "video/ogg": ".ogv",
  "application/ogg": ".ogv",
};

const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const ALLOWED_VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogv"]);

function detectMediaExtension(mimeType: string, rawFileName: string): { ext: string; mediaType: "image" | "video" } | null {
  const cleanMime = mimeType.split(";")[0].trim().toLowerCase();
  const decodedName = (() => {
    try {
      return decodeURIComponent(rawFileName || "");
    } catch {
      return rawFileName || "";
    }
  })();
  const extFromName = path.extname(decodedName).toLowerCase();

  if (VIDEO_MIME_TO_EXT[cleanMime] || ALLOWED_VIDEO_EXTS.has(extFromName)) {
    const ext = ALLOWED_VIDEO_EXTS.has(extFromName) ? extFromName : VIDEO_MIME_TO_EXT[cleanMime] || ".mp4";
    return { ext, mediaType: "video" };
  }

  if (IMAGE_MIME_TO_EXT[cleanMime] || ALLOWED_IMAGE_EXTS.has(extFromName)) {
    const ext = ALLOWED_IMAGE_EXTS.has(extFromName) ? extFromName : IMAGE_MIME_TO_EXT[cleanMime] || ".jpg";
    return { ext, mediaType: "image" };
  }

  return null;
}

const uploadsDir = resolveUploadsDir();

router.use(
  "/uploads",
  express.static(uploadsDir, {
    acceptRanges: true,
    maxAge: "7d",
  }),
);

router.post(
  "/uploads",
  requireAdmin,
  express.raw({
    type: () => true,
    limit: "150mb",
  }),
  async (req, res): Promise<void> => {
    const fileBuffer = Buffer.isBuffer(req.body) ? req.body : null;
    if (!fileBuffer || fileBuffer.length === 0) {
      res.status(400).json({ error: "No media file payload received." });
      return;
    }

    const mimeType = String(req.headers["content-type"] || "");
    const rawFileName = String(req.headers["x-file-name"] || "");
    const detected = detectMediaExtension(mimeType, rawFileName);

    if (!detected) {
      res.status(400).json({
        error: "Unsupported media format. Upload JPG, PNG, WebP, GIF, AVIF, MP4, WebM, or MOV files.",
      });
      return;
    }

    const fileName = `${crypto.randomUUID()}${detected.ext}`;
    const targetPath = path.join(uploadsDir, fileName);

    await fs.promises.writeFile(targetPath, fileBuffer);

    res.status(201).json({
      url: `/api/uploads/${fileName}`,
      mediaType: detected.mediaType,
      size: fileBuffer.length,
    });
  },
);

export default router;
