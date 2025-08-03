import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { UploadController } from './uploads.controller';

@Module({
  controllers: [UploadController],
  providers: [UploadsService],
})
export class UploadsModule {}
