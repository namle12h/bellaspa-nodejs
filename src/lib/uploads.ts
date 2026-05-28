import { Readable } from 'node:stream';
import { cloudinary, configureCloudinary } from '../config/cloudinary.ts';
import { AppError } from './http.ts';
import { env } from '../config/env.ts';

export async function uploadBuffer(buffer: Buffer, options: Record<string, unknown> = {}): Promise<{ secure_url: string }> {
  configureCloudinary();

  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new AppError('Cloudinary credentials are missing', 500);
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(result as { secure_url: string });
    });

    Readable.from(buffer).pipe(stream);
  });
}

export async function deleteByUrl(url?: string | null): Promise<void> {
  configureCloudinary();
  if (!url) {
    return;
  }

  const parts = url.split('/');
  const fileName = parts[parts.length - 1] || '';
  const publicId = fileName.includes('.') ? fileName.slice(0, fileName.lastIndexOf('.')) : fileName;
  if (publicId) {
    await cloudinary.uploader.destroy(publicId);
  }
}
