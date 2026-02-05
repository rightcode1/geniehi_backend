import AWS from 'aws-sdk';
export declare class S3Utils {
    static multerConfig: (filePath: string, acceptAll?: boolean) => {
        storage: import("multer").StorageEngine;
        limits: {
            fileSize: number;
        };
    };
    static deleteFiles: (files: string[]) => Promise<import("aws-sdk/lib/request").PromiseResult<AWS.S3.DeleteObjectsOutput, AWS.AWSError>>;
}
