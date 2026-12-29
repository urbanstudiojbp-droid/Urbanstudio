import fs from "node:fs";
import path from "node:path";
import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import {
  CreateWeddingBookingBody,
  CreateWeddingBookingResponse,
  ListWeddingBookingsResponse,
  UpdateWeddingBookingStatusBody,
  UpdateWeddingBookingStatusParams,
  UpdateWeddingBookingStatusResponse,
} from "@workspace/api-zod";
import { db, weddingBookingsTable } from "@workspace/db";
import { hasAdminSession, requireAdmin } from "../lib/adminAuth";
import { resolveUploadsDir } from "./uploads";

const router: IRouter = Router();
const submitWindows = new Map<string, { count: number; resetsAt: number }>();

type BookingRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  guestCount: number;
  eventDetails: string;
  location: string;
  eventDate: string;
  service: string;
  status: "Pending" | "Contacted" | "Confirmed" | "Completed";
  createdAt: string;
};

const fallbackBookingsPath = path.join(resolveUploadsDir(), "bookings-fallback.json");

function loadFallbackBookings(): BookingRecord[] {
  try {
    if (fs.existsSync(fallbackBookingsPath)) {
      const parsed = JSON.parse(fs.readFileSync(fallbackBookingsPath, "utf8"));
      if (Array.isArray(parsed)) {
        return parsed as BookingRecord[];
      }
    }
  } catch {
    // Fall back to empty list
  }
  return [];
}

function saveFallbackBookingsSnapshot(items: BookingRecord[]): void {
  try {
    fs.writeFileSync(fallbackBookingsPath, JSON.stringify(items, null, 2));
  } catch {
    // Ignore filesystem errors in read-only environments
  }
}

let inMemoryBookings: BookingRecord[] = loadFallbackBookings();

router.post("/bookings", async (req, res): Promise<void> => {
  const isAdmin = hasAdminSession(req);
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const current = submitWindows.get(key);
  if (!isAdmin && current && current.resetsAt > now && current.count >= 5) {
    res.status(429).json({ error: "Too many inquiries were sent. Please wait before trying again." });
    return;
  }

  const raw = req.body || {};
  const selectedServicesText = Array.isArray(raw.services) && raw.services.length
    ? raw.services.join(", ")
    : (typeof raw.service === "string" && raw.service.trim() ? raw.service.trim() : "Photography");

  const normalizedBody = {
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Client",
    email: typeof raw.email === "string" && raw.email.includes("@")
      ? raw.email.trim()
      : `client.${Date.now().toString(36)}@studio.local`,
    phone: typeof raw.phone === "string" && raw.phone.trim() ? raw.phone.trim() : "9301455577",
    guestCount: typeof raw.guestCount === "number" && raw.guestCount > 0 ? raw.guestCount : 1,
    eventDetails: typeof raw.eventDetails === "string" && raw.eventDetails.length >= 15
      ? raw.eventDetails
      : `Booking inquiry for: ${selectedServicesText}. Looking forward to connecting.`,
    location: typeof raw.location === "string" && raw.location.length >= 2 ? raw.location : "Studio / Destination",
    eventDate: raw.eventDate ? new Date(raw.eventDate) : new Date(),
    service: (raw.service === "Films" || raw.service === "Both Photography and Films") ? raw.service : "Photography",
  };

  const parsed = CreateWeddingBookingBody.safeParse(normalizedBody);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const dateStr = parsed.data.eventDate.toISOString().slice(0, 10);

  if (db) {
    try {
      const [created] = await db.insert(weddingBookingsTable).values({
        ...parsed.data,
        eventDate: dateStr,
      }).returning();
      if (created) {
        const bucket = current && current.resetsAt > now
          ? { count: current.count + 1, resetsAt: current.resetsAt }
          : { count: 1, resetsAt: now + 60 * 60 * 1000 };
        submitWindows.set(key, bucket);
        res.status(201).json(CreateWeddingBookingResponse.parse({
          ...created,
          createdAt: created.createdAt.toISOString(),
        }));
        return;
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const newBooking = {
    id: crypto.randomUUID(),
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    guestCount: parsed.data.guestCount,
    eventDetails: parsed.data.eventDetails,
    location: parsed.data.location,
    eventDate: dateStr,
    service: parsed.data.service,
    status: "Pending" as const,
    createdAt: new Date().toISOString(),
  };
  inMemoryBookings.unshift(newBooking);
  saveFallbackBookingsSnapshot(inMemoryBookings);

  const bucket = current && current.resetsAt > now
    ? { count: current.count + 1, resetsAt: current.resetsAt }
    : { count: 1, resetsAt: now + 60 * 60 * 1000 };
  submitWindows.set(key, bucket);

  res.status(201).json(CreateWeddingBookingResponse.parse(newBooking));
});

router.get("/bookings", requireAdmin, async (_req, res): Promise<void> => {
  if (db) {
    try {
      const rows = await db.select().from(weddingBookingsTable).orderBy(desc(weddingBookingsTable.createdAt));
      const response = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
      res.json(ListWeddingBookingsResponse.parse(response));
      return;
    } catch {
      // Fallback to in-memory
    }
  }
  res.json(ListWeddingBookingsResponse.parse(inMemoryBookings));
});

router.patch("/bookings/:id/status", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateWeddingBookingStatusParams.safeParse(req.params);
  const parsed = UpdateWeddingBookingStatusBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (db) {
    try {
      const [updated] = await db
        .update(weddingBookingsTable)
        .set({ status: parsed.data.status })
        .where(eq(weddingBookingsTable.id, params.data.id))
        .returning();
      if (updated) {
        res.json(UpdateWeddingBookingStatusResponse.parse({
          ...updated,
          createdAt: updated.createdAt.toISOString(),
        }));
        return;
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const booking = inMemoryBookings.find((b) => b.id === params.data.id);
  if (!booking) {
    res.status(404).json({ error: "Wedding inquiry not found." });
    return;
  }
  booking.status = parsed.data.status;
  saveFallbackBookingsSnapshot(inMemoryBookings);
  res.json(UpdateWeddingBookingStatusResponse.parse(booking));
});

router.delete("/bookings/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateWeddingBookingStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (db) {
    try {
      const [deleted] = await db
        .delete(weddingBookingsTable)
        .where(eq(weddingBookingsTable.id, params.data.id))
        .returning();
      if (deleted) {
        res.status(204).end();
        return;
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const exists = inMemoryBookings.some((b) => b.id === params.data.id);
  if (!exists) {
    res.status(404).json({ error: "Wedding inquiry not found." });
    return;
  }
  inMemoryBookings = inMemoryBookings.filter((b) => b.id !== params.data.id);
  saveFallbackBookingsSnapshot(inMemoryBookings);
  res.status(204).end();
});

export default router;
