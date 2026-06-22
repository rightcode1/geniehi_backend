"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3Utils = void 0;
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
const multer_s3_1 = __importDefault(require("multer-s3"));
const client_s3_1 = require("@aws-sdk/client-s3");
const common_1 = require("@nestjs/common");
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const dotenv = __importStar(require("dotenv"));
const nodeEnv = process.env.NODE_ENV ?? 'local';
dotenv.config({
    path: path_1.default.resolve(__dirname, `../../.env.${nodeEnv}`),
});
const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
const bucket = process.env.AWS_S3_BUCKET;
class S3Utils {
}
exports.S3Utils = S3Utils;
S3Utils.multerConfig = (filePath, acceptAll = false) => {
    return {
        storage: (0, multer_s3_1.default)({
            s3: new client_s3_1.S3Client({
                region: 'ap-northeast-2',
                credentials: {
                    accessKeyId: accessKeyId,
                    secretAccessKey: secretAccessKey,
                },
            }),
            bucket,
            key: function (req, file, callback) {
                let ext = path_1.default.extname(file.originalname);
                ext = ext.toLowerCase();
                if (!acceptAll && !ext.match(/\.(jpg|jpeg|png)$/)) {
                    return callback(new common_1.BadRequestException('이미지 파일만 업로드 해주세요.'));
                }
                const uuid = (0, uuid_1.v4)();
                callback(null, `${filePath}${uuid}${ext}`);
            },
            contentType: multer_s3_1.default.AUTO_CONTENT_TYPE,
            acl: 'public-read',
        }),
        limits: { fileSize: 20 * 1024 * 1024 },
    };
};
S3Utils.deleteFiles = (files) => {
    const s3 = new aws_sdk_1.default.S3({
        apiVersion: '2006-03-01',
        params: {
            accessKeyId: accessKeyId,
            secretAccessKey: secretAccessKey,
        },
    });
    const objects = [];
    for (const k of files) {
        objects.push({
            Key: String(k),
        });
    }
    const params = {
        Bucket: bucket,
        Delete: {
            Objects: objects,
            Quiet: false,
        },
    };
    return s3.deleteObjects(params).promise();
};
//# sourceMappingURL=s3.utils.js.map