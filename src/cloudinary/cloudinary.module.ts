import { Global, Module } from '@nestjs/common';
import { CloudinaryService } from './cloudinary.service';
import { CloudinaryController } from './cloudinary.controller';
import * as cloudinary from 'cloudinary';

@Global()
@Module({
  controllers: [CloudinaryController],
  providers: [
    CloudinaryService,
    {
      provide: 'CLOUDINARY',
      useFactory: () => {
        return cloudinary.v2.config({
          cloud_name: 'dwgo1ir3x',
          api_key: '438174387761667',
          api_secret: 'w5_zfycgx-rT8UIy2WK4y_f1DXg',
        });
      },
    },
  ],
  exports: [CloudinaryService],
})
export class CloudinaryModule {}
