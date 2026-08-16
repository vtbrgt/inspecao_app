import { toDisplayUri } from '@/api/client';

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Codifica um ArrayBuffer em base64 sem depender de Buffer/btoa. */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const len = bytes.length;
  let result = '';

  for (let i = 0; i < len; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < len ? bytes[i + 1] : 0;
    const b3 = i + 2 < len ? bytes[i + 2] : 0;

    result += BASE64_CHARS[b1 >> 2];
    result += BASE64_CHARS[((b1 & 3) << 4) | (b2 >> 4)];
    result += i + 1 < len ? BASE64_CHARS[((b2 & 15) << 2) | (b3 >> 6)] : '=';
    result += i + 2 < len ? BASE64_CHARS[b3 & 63] : '=';
  }

  return result;
}

export async function imageToBase64DataUri(uri: string): Promise<string> {
  try {
    const response = await fetch(toDisplayUri(uri));
    if (!response.ok) return '';
    const buffer = await response.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    const mime = response.headers.get('content-type') || 'image/jpeg';
    return `data:${mime};base64,${base64}`;
  } catch {
    return '';
  }
}
