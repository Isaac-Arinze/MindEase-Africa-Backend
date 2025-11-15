import { Inject, Injectable } from '@nestjs/common';
import * as cloudinary from 'cloudinary';
import { Readable } from 'stream';

type CloudinaryResponse = {
  secure_url: string;
  public_id: string;
  [key: string]: any;
};

type UploadOptions = Omit<cloudinary.UploadApiOptions, 'resource_type'> & {
  folder?: string;
  public_id?: string;
  resource_type?: 'auto' | 'image' | 'video' | 'raw';
  [key: string]: any;
};

type UploadParams = {
  file: Express.Multer.File;
  options?: UploadOptions;
};

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.v2.config({
      cloud_name: 'dwgo1ir3x',
      api_key: '438174387761667',
      api_secret: 'w5_zfycgx-rT8UIy2WK4y_f1DXg',
    });
  }

  async uploadFile({ file, options = {} }: UploadParams): Promise<CloudinaryResponse> {
    return new Promise<CloudinaryResponse>((resolve, reject) => {
      const uploadOptions: UploadOptions = {
        resource_type: 'auto',
        ...options,
      };

      const upload = cloudinary.v2.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) return reject(error);
          resolve(result as CloudinaryResponse);
        },
      );

      const readableStream = new Readable();
      readableStream.push(file.buffer);
      readableStream.push(null);
      readableStream.pipe(upload);
    });
  }

  async deleteFile(publicId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      cloudinary.v2.uploader.destroy(publicId, (error, result) => {
        if (error) return reject(error);
        resolve(result);
      });
    });
  }
}
