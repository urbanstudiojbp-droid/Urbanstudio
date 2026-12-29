import type { GalleryItemCategory, GalleryItemFormat } from '@workspace/api-client-react';

export interface LocalGalleryItem {
  id: string;
  title: string;
  category: GalleryItemCategory;
  format: GalleryItemFormat;
  mediaUrl: string;
  cameraBody?: string | null;
  description?: string;
  createdAt?: string;
  isLocal: true;
}

const STORAGE_KEY = 'vibrant_studio_local_gallery_v1';
const UPDATE_EVENT = 'vibrant:local-gallery-updated';

export function getLocalPhotos(): LocalGalleryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item: any) => ({
        ...item,
        isLocal: true as const,
      }));
    }
  } catch (err) {
    console.error('Failed to load local photos:', err);
  }
  return [];
}

export function saveLocalPhoto(data: {
  title: string;
  category: GalleryItemCategory;
  format: GalleryItemFormat;
  mediaUrl: string;
  cameraBody?: string | null;
  description?: string;
}): LocalGalleryItem {
  const current = getLocalPhotos();
  const newItem: LocalGalleryItem = {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: data.title.trim() || 'Untitled Frame',
    category: data.category,
    format: data.format,
    mediaUrl: data.mediaUrl,
    cameraBody: data.cameraBody || null,
    description: data.description || '',
    createdAt: new Date().toISOString(),
    isLocal: true,
  };

  const updated = [newItem, ...current];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: updated }));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
    throw new Error('Local storage is full. Please remove some photos or choose a smaller image.');
  }

  return newItem;
}

export function updateLocalPhoto(
  id: string,
  updates: Partial<Omit<LocalGalleryItem, 'id' | 'isLocal'>>
): LocalGalleryItem | null {
  const current = getLocalPhotos();
  const index = current.findIndex(p => p.id === id);
  if (index === -1) return null;

  const updatedItem: LocalGalleryItem = {
    ...current[index],
    ...updates,
    isLocal: true,
  };

  current[index] = updatedItem;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: current }));
  } catch (err) {
    console.error('Failed to update localStorage item:', err);
    throw new Error('Local storage is full. Please remove some photos or choose a smaller image.');
  }

  return updatedItem;
}

export function deleteLocalPhoto(id: string): void {
  const current = getLocalPhotos();
  const filtered = current.filter(p => p.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: filtered }));
  } catch (err) {
    console.error('Failed to delete from localStorage:', err);
  }
}

export function subscribeLocalPhotos(callback: (photos: LocalGalleryItem[]) => void): () => void {
  const handler = () => {
    callback(getLocalPhotos());
  };

  window.addEventListener(UPDATE_EVENT, handler);
  window.addEventListener('storage', handler);

  return () => {
    window.removeEventListener(UPDATE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

/**
 * Compresses an image file client-side using an offscreen canvas
 * to ensure it fits safely inside browser localStorage (~100-250KB JPEG).
 */
export async function compressImageFile(file: File, maxDimension = 1400, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not create canvas context'));
          return;
        }

        // Draw image with smooth scaling
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
