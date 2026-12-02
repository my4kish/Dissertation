import { generateDefect } from './generate';
import type { GenerationRequest, GenerationResponse } from './model';

function reply(response: GenerationResponse) {
  self.postMessage(response);
}

self.onmessage = async ({ data }: MessageEvent<GenerationRequest>) => {
  try {
    const photo = await createImageBitmap(data.photo);
    try {
      reply({ result: await generateDefect(photo, data.settings) });
    } finally {
      photo.close();
    }
  } catch {
    reply({ error: 'Не удалось сгенерировать дефект. Попробуйте другую фотографию.' });
  }
};
