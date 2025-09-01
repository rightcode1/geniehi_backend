import { applyDecorators } from '@nestjs/common';
import { ApiFile } from './api-file.decorator';
import { ApiConsumes } from '@nestjs/swagger';

export function CustomApiFileRequest(
  props: {
    isArray: boolean;
    fileName?: string;
  } = {
    isArray: false,
    fileName: 'image',
  },
) {
  return applyDecorators(
    ApiFile(props.fileName, props.isArray),
    ApiConsumes('multipart/form-data'),
  );
}
