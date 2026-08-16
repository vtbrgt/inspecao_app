import { api } from '@/api/client';

function guessMimeType(uri: string): string {
  const extension = uri.split('.').pop()?.split('?')[0]?.toLowerCase();
  switch (extension) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    default:
      return 'image/jpeg';
  }
}

interface UploadResponse {
  urls: string[];
}

/**
 * Envia uma ou mais fotos (URIs locais escolhidas na câmera/galeria) para a
 * API e devolve as URLs públicas retornadas (ex.: "https://res.cloudinary.com/..."),
 * prontas para entrar no campo `imagens` do item.
 */
export async function uploadImages(localUris: string[]): Promise<string[]> {
  if (localUris.length === 0) return [];

  const form = new FormData();
  localUris.forEach((uri, index) => {
    const mimeType = guessMimeType(uri);
    const extension = mimeType.split('/')[1];
    // O FormData do React Native aceita este formato de arquivo
    // ({ uri, name, type }) — diferente do FormData do DOM no navegador.
    // @ts-expect-error — tipagem do FormData é a do DOM, não a do RN.
    form.append('files', { uri, name: `foto-${index}.${extension}`, type: mimeType });
  });

  const { urls } = await api.postForm<UploadResponse>('/uploads', form);
  return urls;
}
