import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import multerS3 from 'multer-s3';
import { DeleteObjectsCommand, S3Client } from '@aws-sdk/client-s3';
import { BadRequestException } from '@nestjs/common';

import * as dotenv from 'dotenv';

const nodeEnv = process.env.NODE_ENV ?? 'local';

// 이 파일은 ConfigModule 보다 먼저 읽히므로 .env 를 직접 불러온다. (app.module.ts 와 같은 파일)
dotenv.config({
  path:
    process.env.ENV_FILE ?? path.resolve(__dirname, `../../.env.${nodeEnv}`),
});

const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
const bucket = process.env.AWS_S3_BUCKET as string;

/**
 * 액세스 키가 .env 에 있으면 그 키를 쓰고, 없으면 EC2 에 연결한 IAM 역할 권한을 쓴다.
 */
const s3Client = new S3Client({
  region: 'ap-northeast-2',
  credentials:
    accessKeyId && secretAccessKey
      ? { accessKeyId, secretAccessKey }
      : undefined,
});

export class S3Utils {
  static multerConfig = (filePath: string, acceptAll: boolean = false) => {
    return {
      storage: multerS3({
        s3: s3Client,
        bucket, // 버킷 이름
        key: function (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, destination?: string) => void,
        ) {
          let ext = path.extname(file.originalname);
          ext = ext.toLowerCase();
          if (!acceptAll && !ext.match(/\.(jpg|jpeg|png)$/)) {
            return callback(
              new BadRequestException('이미지 파일만 업로드 해주세요.'),
            );
          }
          const uuid = uuidv4();
          callback(null, `${filePath}${uuid}${ext}`);
        },
        // eslint-disable-next-line @typescript-eslint/unbound-method
        contentType: multerS3.AUTO_CONTENT_TYPE, // 자동을 콘텐츠 타입 세팅
      }),
      limits: { fileSize: 20 * 1024 * 1024 }, // 용량 제한
    };
  };

  static deleteFiles = (files: string[]) => {
    if (files.length === 0) return Promise.resolve();
    return s3Client.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: {
          Objects: files.map((k) => ({ Key: String(k) })),
          Quiet: true,
        },
      }),
    );
  };
}
