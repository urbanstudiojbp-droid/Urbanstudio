import fs from "node:fs";
import path from "node:path";
import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import {
  CreateGalleryItemBody,
  CreateGalleryItemResponse,
  DeleteGalleryItemParams,
  ListGalleryResponse,
  UpdateGalleryItemBody,
  UpdateGalleryItemParams,
  UpdateGalleryItemResponse,
} from "@workspace/api-zod";
import { db, galleryItemsTable, studioSettingsTable } from "@workspace/db";
import { requireAdmin } from "../lib/adminAuth";
import { resolveUploadsDir } from "./uploads";

const router: IRouter = Router();

const starterGallery = [
  // 1. Wedding Photography
  {
    id: "00000000-0000-4000-8000-000000000001",
    title: "Vows at Golden Hour",
    category: "Wedding Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A7R V · 50mm f/1.2",
    description: "Sun-drenched outdoor ceremony portraits framed with warm editorial restraint.",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    title: "Quiet Before the Aisle",
    category: "Wedding Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Canon EOS R5 · 85mm f/1.4",
    description: "Intimate bridal getting-ready light captured before the celebration begins.",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    title: "First Dance Glow",
    category: "Wedding Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A7 IV · 35mm f/1.4",
    description: "Soft reception spotlights and unhurried movement on the dance floor.",
  },

  // 2. Pre-Wedding Cinematic Video
  {
    id: "00000000-0000-4000-8000-000000000004",
    title: "Dusk & Silhouettes",
    category: "Pre-Wedding Cinematic Video",
    format: "Cinema Motion Reel",
    mediaUrl: "https://images.pexels.com/photos/3014857/pexels-photo-3014857.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony FX3 · Cinema Reel",
    description: "Anamorphic sunset reel following two quiet hours along the coastline.",
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    title: "Garden Waltz Film",
    category: "Pre-Wedding Cinematic Video",
    format: "Cinema Motion Reel",
    mediaUrl: "https://images.pexels.com/photos/30279928/pexels-photo-30279928/free-photo-of-romantic-wedding-couple-dancing-in-garden.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "RED Komodo 6K",
    description: "Slow-motion romantic story set beneath warm evening string lights.",
  },
  {
    id: "00000000-0000-4000-8000-000000000006",
    title: "Midnight Sparkles Teaser",
    category: "Pre-Wedding Cinematic Video",
    format: "Cinema Motion Reel",
    mediaUrl: "https://images.pexels.com/photos/38551352/pexels-photo-38551352/free-photo-of-romantic-wedding-dance-under-twinkling-lights.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony FX6 · Gimbal",
    description: "Short-form pre-wedding teaser cut for save-the-date announcements.",
  },

  // 3. Candid (Photo & Video)
  {
    id: "00000000-0000-4000-8000-000000000007",
    title: "Unscripted Laughter",
    category: "Candid (Photo & Video)",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/19982656/pexels-photo-19982656/free-photo-of-smiling-man-and-woman-in-dress-holding-hands.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Leica Q3 · 28mm",
    description: "Real smiles caught mid-conversation without a single posed cue.",
  },
  {
    id: "00000000-0000-4000-8000-000000000008",
    title: "Between the Toasts",
    category: "Candid (Photo & Video)",
    format: "Cinema Motion Reel",
    mediaUrl: "https://images.pexels.com/photos/3014856/pexels-photo-3014856.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A7S III · Handheld",
    description: "Handheld highlight clip preserving ambient laughter and clinking glasses.",
  },
  {
    id: "00000000-0000-4000-8000-000000000009",
    title: "Good Company",
    category: "Candid (Photo & Video)",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/291759/pexels-photo-291759.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Nikon Z8 · 50mm f/1.2",
    description: "Warm stolen glances between friends and family during cocktail hour.",
  },

  // 4. Traditional (Photo & Video)
  {
    id: "00000000-0000-4000-8000-000000000010",
    title: "Crimson Bridal Reflection",
    category: "Traditional (Photo & Video)",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/28941551/pexels-photo-28941551/free-photo-of-elegant-bride-in-traditional-attire-mirror-reflection.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Canon EOS R5 · 50mm",
    description: "Classic royal bridal portrait honoring intricate zari, jewellery, and heritage.",
  },
  {
    id: "00000000-0000-4000-8000-000000000011",
    title: "Sacred Rituals Film",
    category: "Traditional (Photo & Video)",
    format: "Cinema Motion Reel",
    mediaUrl: "https://images.pexels.com/photos/29226150/pexels-photo-29226150/free-photo-of-south-asian-bride-during-pre-wedding-ritual.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Dual Sony FX3 Rig",
    description: "Multi-camera ceremony film documenting every traditional blessing in full.",
  },
  {
    id: "00000000-0000-4000-8000-000000000012",
    title: "Heritage Courtyard Frame",
    category: "Traditional (Photo & Video)",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/27500768/pexels-photo-27500768/free-photo-of-a-bride-in-traditional-indian-attire-posing-for-a-photo.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Fujifilm GFX 100S",
    description: "Timeless full-length attire portrait set inside carved sandstone arches.",
  },

  // 5. Maternity Photography
  {
    id: "00000000-0000-4000-8000-000000000013",
    title: "Morning Light & Grace",
    category: "Maternity Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/20770621/pexels-photo-20770621.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A7R V · 85mm",
    description: "Soft natural window portraits celebrating a quiet new chapter.",
  },
  {
    id: "00000000-0000-4000-8000-000000000014",
    title: "Meadow Expectancy",
    category: "Maternity Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/8043211/pexels-photo-8043211.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Canon R6 II · 50mm",
    description: "Breezy outdoor golden-hour session framed amid warm tall grasses.",
  },
  {
    id: "00000000-0000-4000-8000-000000000015",
    title: "Crimson Studio Drape",
    category: "Maternity Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/25470070/pexels-photo-25470070.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Profoto Studio · 85mm",
    description: "Sculpted studio lighting tailored for fine-art maternity keepsakes.",
  },

  // 6. Baby Photoshoot
  {
    id: "00000000-0000-4000-8000-000000000016",
    title: "First Peaceful Slumber",
    category: "Baby Photoshoot",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/4005590/pexels-photo-4005590.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Canon EOS R5 · 50mm Macro",
    description: "Gentle, baby-safe studio setup using breathable knit wraps and warm light.",
  },
  {
    id: "00000000-0000-4000-8000-000000000017",
    title: "Cozy Knit Keepsake",
    category: "Baby Photoshoot",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/31036228/pexels-photo-31036228/free-photo-of-adorable-sleeping-baby-in-knit-hat-and-swaddle.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A7 IV · 35mm",
    description: "Tiny milestone portraits styled in soft pastel tones and organic textures.",
  },
  {
    id: "00000000-0000-4000-8000-000000000018",
    title: "Sage Swaddle Portrait",
    category: "Baby Photoshoot",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/32413034/pexels-photo-32413034/free-photo-of-peaceful-newborn-baby-in-green-knit-wrap.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Nikon Z8 · 50mm",
    description: "Calm newborn storytelling designed for heirloom nursery prints.",
  },

  // 7. Fashion Photography
  {
    id: "00000000-0000-4000-8000-000000000019",
    title: "Editorial Silhouette",
    category: "Fashion Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/11844304/pexels-photo-11844304.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Fujifilm GFX 100 · 80mm",
    description: "Clean high-fashion lookbook framing with crisp directional studio contrast.",
  },
  {
    id: "00000000-0000-4000-8000-000000000020",
    title: "Atelier Runway Frame",
    category: "Fashion Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/19590840/pexels-photo-19590840.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A1 · 70-200mm GM",
    description: "Designer capsule campaign capturing fabric drape and confident posture.",
  },
  {
    id: "00000000-0000-4000-8000-000000000021",
    title: "Amber Light Study",
    category: "Fashion Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/16534348/pexels-photo-16534348.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Canon R5 · 85mm f/1.2",
    description: "Magazine-grade beauty and couture portraiture on warm seamless tones.",
  },

  // 8. Product Photography
  {
    id: "00000000-0000-4000-8000-000000000022",
    title: "Botanical Fragrance Glass",
    category: "Product Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/15097440/pexels-photo-15097440/free-photo-of-luxury-fragrances-in-glass-bottles.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Sony A7R V · 90mm Macro",
    description: "Specular highlights and luxury bottle styling for beauty & skincare launches.",
  },
  {
    id: "00000000-0000-4000-8000-000000000023",
    title: "Objects in Afternoon Light",
    category: "Product Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Canon R5 · 50mm",
    description: "Tactile lifestyle tabletop compositions built for D2C storefront hero banners.",
  },
  {
    id: "00000000-0000-4000-8000-000000000024",
    title: "Minimal Craft Study",
    category: "Product Photography",
    format: "Still Photograph",
    mediaUrl: "https://images.pexels.com/photos/3225518/pexels-photo-3225518.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Studio Tethered Capture",
    description: "Editorial color blocking and crisp detail shots for modern consumer goods.",
  },

  // 9. LED Wall on Rent
  {
    id: "00000000-0000-4000-8000-000000000025",
    title: "P2.9 Main Stage LED Backdrop",
    category: "LED Wall on Rent",
    format: "Rental Equipment",
    mediaUrl: "https://images.pexels.com/photos/7081216/pexels-photo-7081216.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "P2.9 Indoor / P3.9 Outdoor",
    description: "High-brightness modular stage LED wall for sangeet nights, concerts, and corporate keynotes.",
  },
  {
    id: "00000000-0000-4000-8000-000000000026",
    title: "Wedding Reception Wide Screen",
    category: "LED Wall on Rent",
    format: "Rental Equipment",
    mediaUrl: "https://images.pexels.com/photos/12111225/pexels-photo-12111225.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Custom Sizes · Full Setup",
    description: "Seamless curved or flat widescreen LED panels with live camera relay & operator crew.",
  },
  {
    id: "00000000-0000-4000-8000-000000000027",
    title: "Live Concert & DJ Visual Array",
    category: "LED Wall on Rent",
    format: "Rental Equipment",
    mediaUrl: "https://images.pexels.com/photos/12787862/pexels-photo-12787862.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Novastar 4K Controller",
    description: "4K processor-driven concert LED rigging synchronized with dynamic stage lighting.",
  },

  // 10. Drone on Rent
  {
    id: "00000000-0000-4000-8000-000000000028",
    title: "4K Cinema Aerial Unit",
    category: "Drone on Rent",
    format: "Rental Equipment",
    mediaUrl: "https://images.pexels.com/photos/3823555/pexels-photo-3823555/free-photo-of-a-sleek-white-drone-flying-under-a-clear-blue-sky-capturing-aerial-views.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "DJI Mavic 3 Cine · 5.1K",
    description: "Licensed pilot & stabilized 4K aerial rig for grand venue reveals and baraat processions.",
  },
  {
    id: "00000000-0000-4000-8000-000000000029",
    title: "Night Event & Festival Drone",
    category: "Drone on Rent",
    format: "Rental Equipment",
    mediaUrl: "https://images.pexels.com/photos/1574480/pexels-photo-1574480.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "DJI Inspire · Dual Pilot",
    description: "Low-light aerial coverage with dual-operator framing for outdoor receptions and shows.",
  },
  {
    id: "00000000-0000-4000-8000-000000000030",
    title: "FPV & Dynamic Tracking Rig",
    category: "Drone on Rent",
    format: "Rental Equipment",
    mediaUrl: "https://images.pexels.com/photos/1336211/pexels-photo-1336211.jpeg?auto=compress&cs=tinysrgb&w=1200",
    cameraBody: "Cinewhoop FPV 4K",
    description: "Close-proximity indoor/outdoor FPV flythroughs for pre-weddings and brand reels.",
  },
] as const;

type GalleryRecord = {
  id: string;
  title: string;
  category: typeof starterGallery[number]["category"] | "Portraits" | "Weddings" | "Products" | "Corporate";
  format: "Still Photograph" | "Cinema Motion Reel" | "Rental Equipment";
  mediaUrl: string;
  cameraBody: string | null;
  description: string;
  createdAt: string;
};

const fallbackSnapshotPath = path.join(resolveUploadsDir(), "gallery-fallback.json");

function loadFallbackGallery(): GalleryRecord[] {
  const defaults: GalleryRecord[] = starterGallery.map((item, index) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    format: item.format,
    mediaUrl: item.mediaUrl,
    cameraBody: item.cameraBody ?? null,
    description: item.description,
    createdAt: new Date(Date.now() - index * 60000).toISOString(),
  }));

  try {
    if (fs.existsSync(fallbackSnapshotPath)) {
      const parsed = JSON.parse(fs.readFileSync(fallbackSnapshotPath, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as GalleryRecord[];
      }
    }
  } catch {
    // Fall back to starter gallery
  }
  return defaults;
}

function saveFallbackGallerySnapshot(items: GalleryRecord[]): void {
  try {
    fs.writeFileSync(fallbackSnapshotPath, JSON.stringify(items, null, 2));
  } catch {
    // Ignore filesystem errors in read-only environments
  }
}

let inMemoryGallery: GalleryRecord[] = loadFallbackGallery();

async function ensureStarterGallery(): Promise<void> {
  if (!db) return;
  try {
    await db.transaction(async (tx) => {
      const [marker] = await tx
        .select({ key: studioSettingsTable.key })
        .from(studioSettingsTable)
        .where(eq(studioSettingsTable.key, "starter-gallery-v2"))
        .limit(1);
      if (marker) return;

      await tx.insert(galleryItemsTable).values([...starterGallery]).onConflictDoNothing();
      await tx
        .insert(studioSettingsTable)
        .values({ key: "starter-gallery-v2", value: "inserted" })
        .onConflictDoNothing();
    });
  } catch {
    // DB not reachable, will use inMemoryGallery
  }
}

router.get("/gallery", async (_req, res): Promise<void> => {
  if (db) {
    try {
      await ensureStarterGallery();
      const rows = await db.select().from(galleryItemsTable).orderBy(desc(galleryItemsTable.createdAt));
      const response = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
      res.json(ListGalleryResponse.parse(response));
      return;
    } catch {
      // Fallback to in-memory
    }
  }
  res.json(ListGalleryResponse.parse(inMemoryGallery));
});

router.post("/gallery", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateGalleryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (db) {
    try {
      const [created] = await db.insert(galleryItemsTable).values(parsed.data).returning();
      if (created) {
        res.status(201).json(CreateGalleryItemResponse.parse({ ...created, createdAt: created.createdAt.toISOString() }));
        return;
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const createdItem: GalleryRecord = {
    id: crypto.randomUUID(),
    title: parsed.data.title,
    category: parsed.data.category,
    format: parsed.data.format,
    mediaUrl: parsed.data.mediaUrl,
    cameraBody: parsed.data.cameraBody ?? null,
    description: parsed.data.description,
    createdAt: new Date().toISOString(),
  };
  inMemoryGallery.unshift(createdItem);
  saveFallbackGallerySnapshot(inMemoryGallery);
  res.status(201).json(CreateGalleryItemResponse.parse(createdItem));
});

router.patch("/gallery/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateGalleryItemParams.safeParse(req.params);
  const parsed = UpdateGalleryItemBody.safeParse(req.body);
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
        .update(galleryItemsTable)
        .set(parsed.data)
        .where(eq(galleryItemsTable.id, params.data.id))
        .returning();
      if (updated) {
        res.json(UpdateGalleryItemResponse.parse({ ...updated, createdAt: updated.createdAt.toISOString() }));
        return;
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const item = inMemoryGallery.find((i) => i.id === params.data.id);
  if (!item) {
    res.status(404).json({ error: "Portfolio item not found." });
    return;
  }
  Object.assign(item, parsed.data, {
    cameraBody: parsed.data.cameraBody !== undefined ? parsed.data.cameraBody : item.cameraBody,
  });
  saveFallbackGallerySnapshot(inMemoryGallery);
  res.json(UpdateGalleryItemResponse.parse(item));
});

router.delete("/gallery/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteGalleryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (db) {
    try {
      const [deleted] = await db.delete(galleryItemsTable).where(eq(galleryItemsTable.id, params.data.id)).returning();
      if (deleted) {
        res.status(204).end();
        return;
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const exists = inMemoryGallery.some((i) => i.id === params.data.id);
  if (!exists) {
    res.status(404).json({ error: "Portfolio item not found." });
    return;
  }
  inMemoryGallery = inMemoryGallery.filter((i) => i.id !== params.data.id);
  saveFallbackGallerySnapshot(inMemoryGallery);
  res.status(204).end();
});

export default router;
