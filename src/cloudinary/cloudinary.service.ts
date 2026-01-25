import { Injectable } from '@nestjs/common';
import * as cloudinary from 'cloudinary';
import { Readable } from 'stream';

type CloudinaryResponse = {
  secure_url: string;
  public_id: string;
} & Record<string, unknown>;

type UploadOptions = Omit<cloudinary.UploadApiOptions, 'resource_type'> & {
  folder?: string;
  public_id?: string;
  resource_type?: 'auto' | 'image' | 'video' | 'raw';
} & Record<string, unknown>;

type UploadParams = {
  file: Express.Multer.File;
  options?: UploadOptions;
};

@Injectable()
export class CloudinaryService {
  private isConfigured = false;

  constructor() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      console.warn(
        '⚠️  Cloudinary configuration is missing. File upload features will not work until CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables are set.',
      );
      this.isConfigured = false;
      return;
    }

    cloudinary.v2.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
    this.isConfigured = true;
  }

  async uploadFile({
    file,
    options = {},
  }: UploadParams): Promise<CloudinaryResponse> {
    if (!this.isConfigured) {
      throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables.');
    }

    return new Promise<CloudinaryResponse>((resolve, reject) => {
      const uploadOptions: UploadOptions = {
        resource_type: 'auto',
        ...options,
      };

      const upload = cloudinary.v2.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            const message =
              error instanceof Error
                ? error.message
                : typeof error === 'object' &&
                    error !== null &&
                    'message' in error &&
                    typeof (error as { message: unknown }).message === 'string'
                  ? (error as { message: string }).message
                  : 'Cloudinary upload failed';

            return reject(new Error(message));
          }
          resolve(result as CloudinaryResponse);
        },
      );

      const readableStream = new Readable();
      readableStream.push(file.buffer);
      readableStream.push(null);
      readableStream.pipe(upload);
    });
  }

  async deleteFile(publicId: string): Promise<cloudinary.UploadApiResponse> {
    if (!this.isConfigured) {
      throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables.');
    }

    return new Promise<cloudinary.UploadApiResponse>((resolve, reject) => {
      void cloudinary.v2.uploader.destroy(publicId, (error, result) => {
        if (error) {
          const message =
            error instanceof Error
              ? error.message
              : typeof error === 'object' &&
                  error !== null &&
                  'message' in error &&
                  typeof (error as { message: unknown }).message === 'string'
                ? (error as { message: string }).message
                : 'Cloudinary delete failed';

          return reject(new Error(message));
        }
        resolve(result as cloudinary.UploadApiResponse);
      });
    });
  }
}
