import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.ts';

let configured = false;

export function configureCloudinary(): void {
  if (configured) {
    return;
  }

  if (env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret) {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
  }

  configured = true;
}

export { cloudinary };
