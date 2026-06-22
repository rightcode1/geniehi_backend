import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import multerS3 from 'multer-s3';
import { S3Client } from '@aws-sdk/client-s3';
import { BadRequestException } from '@nestjs/common';
import AWS from 'aws-sdk';

import * as dotenv from 'dotenv';

const nodeEnv = process.env.NODE_ENV ?? 'local';

dotenv.config({
  path: path.resolve(__dirname, `../../.env.${nodeEnv}`),
});

const accessKeyId = process.env.AWS_ACCESS_KEY_ID as string;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY as string;
const bucket = process.env.AWS_S3_BUCKET as string;

export class S3Utils {
  static multerConfig = (filePath: string, acceptAll: boolean = false) => {
    return {
      storage: multerS3({
        s3: new S3Client({
          region: 'ap-northeast-2',
          credentials: {
            accessKeyId: accessKeyId,
            secretAccessKey: secretAccessKey,
          },
        }),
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
        acl: 'public-read', // 클라이언트에서 자유롭게 가용하기 위함
      }),
      limits: { fileSize: 20 * 1024 * 1024 }, // 용량 제한
    };
  };

  static deleteFiles = (files: string[]) => {
    const s3 = new AWS.S3({
      apiVersion: '2006-03-01',
      params: {
        accessKeyId: accessKeyId,
        secretAccessKey: secretAccessKey,
      },
    });

    const objects: {
      Key: string;
    }[] = [];
    for (const k of files) {
      objects.push({
        Key: String(k),
      });
    }
    const params: {
      Bucket: string;
      Delete: {
        Objects: {
          Key: string;
        }[];
        Quiet: boolean;
      };
    } = {
      Bucket: bucket,
      Delete: {
        Objects: objects,
        Quiet: false,
      },
    };

    return s3.deleteObjects(params).promise();
  };
}

// export const multerConfig = (filePath: string) => {
//   return {
//     storage: multerS3({
//       s3: new S3Client({
//         credentials: {
//           accessKeyId: accessKeyId,
//           secretAccessKey: secretAccessKey,
//         },
//       }),
//       bucket, // 버킷 이름
//       key: function (
//         req: Express.Request,
//         file: Express.Multer.File,
//         callback: (error: Error | null, destination?: string) => void,
//       ) {
//         let ext = path.extname(file.originalname);
//         ext = ext.toLowerCase();
//         if (!ext.match(/\.(jpg|jpeg|png)$/)) {
//           return callback(
//             new BadRequestException('이미지 파일만 업로드 해주세요.'),
//           );
//         }
//         const uuid = uuidv4();
//         callback(null, `${filePath}${uuid}${ext}`);
//       },
//       // eslint-disable-next-line @typescript-eslint/unbound-method
//       contentType: multerS3.AUTO_CONTENT_TYPE, // 자동을 콘텐츠 타입 세팅
//       acl: 'public-read', // 클라이언트에서 자유롭게 가용하기 위함
//     }),
//     limits: { fileSize: 20 * 1024 * 1024 }, // 용량 제한
//   };
// };
//
// export const deleteFiles = (files: string[]) => {
//   const s3 = new AWS.S3({
//     apiVersion: '2006-03-01',
//     params: {
//       accessKeyId: accessKeyId,
//       secretAccessKey: secretAccessKey,
//     },
//   });
//
//   const objects: {
//     Key: string;
//   }[] = [];
//   for (const k of files) {
//     objects.push({
//       Key: String(k),
//     });
//   }
//   const params: {
//     Bucket: string;
//     Delete: {
//       Objects: {
//         Key: string;
//       }[];
//       Quiet: boolean;
//     };
//   } = {
//     Bucket: process.env.AWS_BUCKET as string,
//     Delete: {
//       Objects: objects,
//       Quiet: false,
//     },
//   };
//
//   return s3.deleteObjects(params).promise();
// };

// export const createdFiles = async (fileName: string, fileBuffer: Buffer) => {
//   const params: PutObjectRequest = {
//     Bucket: bucket,
//     Key: 'image/' + fileName,
//     ACL: 'public-read',
//     Body: fileBuffer,
//     ContentType: 'image/png',
//   };
//   return s3.upload(params).promise();
// };
