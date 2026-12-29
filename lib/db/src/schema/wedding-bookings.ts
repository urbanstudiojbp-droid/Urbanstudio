import { createInsertSchema } from "drizzle-zod";
import { date, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const weddingBookingsTable = pgTable("wargo_wedding_bookings", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  guestCount: integer("guest_count").notNull(),
  eventDetails: text("event_details").notNull(),
  location: text("location").notNull(),
  eventDate: date("event_date", { mode: "string" }).notNull(),
  service: text("service").notNull(),
  status: text("status").notNull().default("Pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertWeddingBookingSchema = createInsertSchema(weddingBookingsTable).omit({
  id: true,
  status: true,
  createdAt: true,
});

export type InsertWeddingBooking = z.infer<typeof insertWeddingBookingSchema>;
export type WeddingBooking = typeof weddingBookingsTable.$inferSelect;
