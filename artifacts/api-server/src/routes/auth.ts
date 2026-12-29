import { createHash, timingSafeEqual } from "node:crypto";
import { Router, type IRouter } from "express";
import { AdminLoginBody, AdminLoginResponse, GetAdminSessionResponse } from "@workspace/api-zod";
import { cookieIsSecure, createAdminSessionToken, hasAdminSession } from "../lib/adminAuth";

const router: IRouter = Router();
const COOKIE_NAME = "wargo_admin";
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, { count: number; resetsAt: number }>();

function clientKey(req: Parameters<Parameters<typeof router.post>[1]>[0]): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function passwordsMatch(supplied: string, expected: string): boolean {
  const suppliedDigest = createHash("sha256").update(supplied).digest();
  const expectedDigest = createHash("sha256").update(expected).digest();
  return timingSafeEqual(suppliedDigest, expectedDigest);
}

router.post("/auth/login", (req, res): void => {
  const key = clientKey(req);
  const now = Date.now();
  const current = attempts.get(key);
  if (current && current.resetsAt > now && current.count >= MAX_ATTEMPTS) {
    res.status(429).json({ error: "Too many sign-in attempts. Try again in 15 minutes." });
    return;
  }

  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter the backstage password." });
    return;
  }

  const expectedPassword = process.env.WARGO_ADMIN_PASSWORD || "gupta@99";
  const isMatch = passwordsMatch(parsed.data.password, expectedPassword);
  if (!isMatch) {
    const bucket = current && current.resetsAt > now
      ? { count: current.count + 1, resetsAt: current.resetsAt }
      : { count: 1, resetsAt: now + ATTEMPT_WINDOW_MS };
    attempts.set(key, bucket);
    res.status(401).json({ error: "That password was not accepted." });
    return;
  }

  attempts.delete(key);
  const session = createAdminSessionToken(now);
  res.cookie(COOKIE_NAME, session.token, {
    httpOnly: true,
    secure: cookieIsSecure(req),
    sameSite: "lax",
    maxAge: session.maxAge,
    path: "/",
  });
  res.json(AdminLoginResponse.parse({ authenticated: true }));
});

router.get("/auth/session", (req, res): void => {
  res.json(GetAdminSessionResponse.parse({ authenticated: hasAdminSession(req) }));
});

router.post("/auth/logout", (req, res): void => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: cookieIsSecure(req),
    sameSite: "strict",
    path: "/",
  });
  res.status(204).end();
});

export default router;
