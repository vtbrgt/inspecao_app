import { api } from '@/api/client';
import { Platform } from 'react-native';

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

  for (let index = 0; index < localUris.length; index++) {
    const uri = localUris[index];
    const mimeType = guessMimeType(uri);
    const extension = mimeType.split('/')[1] || 'jpg';
    const fileName = `foto-${index}.${extension}`;

    if (Platform.OS === 'web') {
      // Na Web, converte a URI do blob local em um arquivo File compatível com o FormData do DOM
      const response = await fetch(uri);
      const blob = await response.blob();
      const file = new File([blob], fileName, { type: mimeType });

      form.append('files', file);
    } else {
      // No React Native (iOS/Android), mantém a estrutura de objeto nativa
      // @ts-expect-error — tipagem do FormData é a do DOM, não a do RN.
      form.append('files', { uri, name: fileName, type: mimeType });
    }
  }

  const { urls } = await api.postForm<UploadResponse>('/uploads', form);
  return urls;
}
