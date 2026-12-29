import { createHmac, timingSafeEqual } from "node:crypto";
import type { Request, RequestHandler } from "express";

const COOKIE_NAME = "wargo_admin";

function sessionSecret(): string {
  return process.env.SESSION_SECRET || "vibrant-studio-session-secret-key-32-chars-long-min";
}

function cookieValue(req: Request): string | undefined {
  const raw = req.headers.cookie;
  if (!raw) return undefined;
  const entry = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!entry) return undefined;
  try {
    return decodeURIComponent(entry.slice(COOKIE_NAME.length + 1));
  } catch {
    return undefined;
  }
}

function signature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createAdminSessionToken(now = Date.now()): { token: string; maxAge: number } {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET is not configured");

  const maxAge = 8 * 60 * 60 * 1000;
  const payload = `${now + maxAge}.${crypto.randomUUID()}`;
  return { token: `${payload}.${signature(payload, secret)}`, maxAge };
}

export function hasAdminSession(req: Request, now = Date.now()): boolean {
  const secret = sessionSecret();
  const token = cookieValue(req);
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAt, nonce, receivedSignature] = parts;
  const expiry = Number(expiresAt);
  if (!Number.isSafeInteger(expiry) || expiry <= now || !nonce || !receivedSignature) return false;

  const payload = `${expiresAt}.${nonce}`;
  const expected = Buffer.from(signature(payload, secret), "base64url");
  const actual = Buffer.from(receivedSignature, "base64url");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function cookieIsSecure(req: Request): boolean {
  return process.env.NODE_ENV === "production" || req.get("x-forwarded-proto")?.split(",")[0].trim() === "https";
}

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!hasAdminSession(req)) {
    res.status(401).json({ error: "A valid backstage session is required." });
    return;
  }
  next();
};
