import {
  ApiExtraModels,
  ApiOkResponse,
  ApiResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { applyDecorators, Type } from '@nestjs/common';
import { baseResponse } from '../dto/responseSuccess.dto';

export const ApiListResponse = <TModel extends Type<unknown>>(
  model: TModel,
  meta?: any,
) => {
  return applyDecorators(
    ApiOkResponse({
      description: '성공',
      schema: {
        allOf: [
          {
            properties: {
              statusCode: {
                description: '상태코드',
                default: 200,
                type: 'number',
              },
              message: {
                description: '서버메시지',
                default: 'success',
                type: 'string',
              },
              meta: {
                description: 'meta',
                type: 'object',
                properties: {
                  limit: {
                    description: '현재 데이터 갯수',
                    type: 'number',
                  },
                  page: {
                    description: '현재 페이지',
                    type: 'number',
                  },
                  totalCount: {
                    description: '총 데이터 갯수',
                    type: 'number',
                  },
                  totalPage: {
                    description: '총 페이지 수',
                    type: 'number',
                  },
                  ...meta,
                },
              },
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
            },
          },
        ],
      },
    }),
    ApiExtraModels(model),
  );
};
