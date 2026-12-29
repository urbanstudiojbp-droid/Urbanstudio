export type RealtimeSyncTopic = 'gallery' | 'bookings';

const CHANNEL_NAME = 'wargo_studio_sync_v1';
const STORAGE_PING_KEY = 'wargo_studio_sync_ping_v1';

/**
 * Broadcasts a data-change signal across open browser tabs so Home and Admin
 * reflect gallery and booking updates in real time without a page refresh.
 */
export function notifyRealtimeSync(topic: RealtimeSyncTopic): void {
  if (typeof window === 'undefined') return;
  const payload = { topic, ts: Date.now() };
  try {
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.postMessage(payload);
      channel.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts
  }
  try {
    localStorage.setItem(STORAGE_PING_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeRealtimeSync(onSync: (topic: RealtimeSyncTopic) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  let channel: BroadcastChannel | null = null;
  try {
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => {
        const topic = event.data?.topic;
        if (topic === 'gallery' || topic === 'bookings') {
          onSync(topic);
        }
      };
    }
  } catch {
    channel = null;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_PING_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue);
      if (parsed?.topic === 'gallery' || parsed?.topic === 'bookings') {
        onSync(parsed.topic);
      }
    } catch {
      // Ignore malformed storage payloads
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener('storage', handleStorage);
    channel?.close();
  };
}
