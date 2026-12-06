import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Can } from '@nestjs/authorization';
import { VenuePolicy } from '../venues/venue.policy';
import { MAX_IMAGE_BYTES, UploadsService } from './uploads.service';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  /** multipart/form-data with field `file`; staff and admin, for venue images. */
  @Post('images')
  @HttpCode(HttpStatus.CREATED)
  @Can(VenuePolicy, 'update')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    }),
  )
  uploadImage(@UploadedFile() file: { buffer: Buffer } | undefined) {
    return this.uploads.saveImage(file);
  }
}
