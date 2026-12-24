// Sends ready-made friendly text with a link. The player picks who gets it.
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Character } from '../characters/character.ts';
import { drawDisc, type Skin } from '../render/disc.ts';

export type ShareOutcome = 'shared' | 'cancelled' | 'whatsapp';

export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Tries the phone's own share sheet with a picture, then without one, then
 * falls back to a plain WhatsApp link.
 */
export async function shareText(text: string, picture: File | null): Promise<ShareOutcome> {
  // Inside the Android app the web share sheet is missing: use the phone's own.
  if (Capacitor.isNativePlatform()) {
    try { await Share.share({ text }); return 'shared'; } catch { return 'cancelled'; }
  }
  if (typeof navigator.share === 'function') {
    try {
      if (picture && navigator.canShare?.({ files: [picture], text })) await navigator.share({ files: [picture], text });
      else await navigator.share({ text });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      // Anything else: this browser cannot do it, so use WhatsApp.
    }
  }
  const url = whatsappUrl(text);
  const win = window.open(url, '_blank', 'noopener');
  // Some in-app browsers block new windows (with noopener, null is normal).
  if (!win && document.visibilityState === 'visible' && /; wv\)|FBAN|FBAV|Instagram/.test(navigator.userAgent)) {
    window.location.href = url;
  }
  return 'whatsapp';
}

/** Paints the share picture on this device: the falling face and its name. */
export async function makePicture(skin: Skin, name: string, king: boolean): Promise<File | null> {
  const size = 720;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  if (!c) return null;
  const g = c.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#0f8b8d'); g.addColorStop(0.55, '#0a5a72'); g.addColorStop(1, '#1b2a5e');
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath(); c.moveTo(360, 390);
    c.lineTo(360 + Math.cos(a) * 900, 390 + Math.sin(a) * 900);
    c.lineTo(360 + Math.cos(a + 0.25) * 900, 390 + Math.sin(a + 0.25) * 900);
    c.fill();
  }
  c.fillStyle = '#ffc21a'; c.beginPath(); c.arc(360, 390, 232, 0, 7); c.fill();
  c.fillStyle = '#1c120b'; c.beginPath(); c.arc(360, 390, 214, 0, 7); c.fill();
  const ch = new Character();
  ch.react('falling', 9);
  ch.time = 1.1;
  drawDisc(c, { skin, x: 360, y: 380, r: 150, ch, king, spin: -0.22 }, 150);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  const text = `${name} fell in!`;
  c.font = '800 92px "Baloo 2"';
  c.lineWidth = 24; c.strokeStyle = '#fff'; c.strokeText(text, 360, 92);
  c.fillStyle = '#ff3b30'; c.fillText(text, 360, 92);
  c.font = '800 44px "Baloo 2"';
  c.fillStyle = '#fff'; c.fillText('Your turn. Carrom Faces', 360, 668);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.86));
  return blob ? new File([blob], 'carrom-faces.jpg', { type: 'image/jpeg' }) : null;
}
