// NestJS Controller xử lý upload chunk và merge file
import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

const TEMP_DIR = path.join(__dirname, '..', 'temp'); // Thư mục lưu tạm chunk và file đã merge

@Controller('upload')
export class UploadController {
  // Upload từng chunk (1 file nhỏ)
  @Post('chunk')
  @UseInterceptors(FileInterceptor('file'))
  uploadChunk(@UploadedFile() file: any, @Body() body) {
    const { fileId, chunkIndex } = body;

    const dir = path.join(TEMP_DIR, fileId); // Thư mục theo fileId riêng biệt
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const chunkPath = path.join(dir, chunkIndex); // Mỗi chunk lưu với tên là chỉ số
    fs.writeFileSync(chunkPath, file.buffer); // Lưu chunk vào ổ cứng

    console.log(`✅ Saved chunk ${chunkIndex} for file ${fileId}`);
    return { message: 'Chunk uploaded' };
  }

  // Merge các chunk sau khi upload xong
  @Post('merge')
  async mergeChunks(@Body() body, @Res() res: Response) {
    const { fileId, totalChunks, fileName } = body;

    const dir = path.join(TEMP_DIR, fileId);
    const mergedPath = path.join(TEMP_DIR, fileName); // Đường dẫn file sau khi merge

    const writeStream = fs.createWriteStream(mergedPath);

    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = path.join(dir, i.toString());
      const data = fs.readFileSync(chunkPath);
      writeStream.write(data); // Ghi từng chunk theo thứ tự
    }

    writeStream.end();
    console.log(`🎉 File ${fileName} merged successfully.`);

    return res.json({ message: 'File merged', path: mergedPath });
  }
}
