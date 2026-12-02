export interface Photo {
  file: File;
  width: number;
  height: number;
}

const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
const jpegSignature = [255, 216, 255];
const maxPixels = 20_000_000;
const maxSide = 8192;

export async function readPhoto(file: File): Promise<Photo> {
  const bytes = new Uint8Array(await file.slice(0, pngSignature.length).arrayBuffer());
  if (![pngSignature, jpegSignature].some((signature) =>
    signature.every((byte, index) => bytes[index] === byte))) {
    throw new Error('Выберите изображение в формате JPG или PNG.');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Не удалось открыть изображение. Проверьте файл или выберите другой.');
  }
  const { width, height } = bitmap;
  bitmap.close();

  if (width * height > maxPixels || Math.max(width, height) > maxSide) {
    throw new Error('Поддерживаются фото до 20 Мп и до 8192 пикселей по каждой стороне.');
  }

  return { file, width, height };
}
