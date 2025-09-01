import { ApiBody } from '@nestjs/swagger';

export const ApiFile =
  (fileName = 'image', isArray: boolean): MethodDecorator =>
  (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    ApiBody({
      type: 'multipart/form-data',
      required: true,
      schema: {
        type: 'object',
        properties: isArray
          ? {
              [fileName]: {
                type: 'array',
                items: {
                  type: 'string',
                  format: 'binary',
                },
              },
            }
          : {
              [fileName]: {
                type: 'string',
                format: 'binary',
              },
            },
      },
    })(target, propertyKey, descriptor);
  };
