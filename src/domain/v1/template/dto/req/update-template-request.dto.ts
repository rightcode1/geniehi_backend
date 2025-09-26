import { PartialType } from '@nestjs/swagger';
import { CreateTemplateRequestDto } from './create-template-request.dto';

export class UpdateTemplateRequestDto extends PartialType(
  CreateTemplateRequestDto,
) {}
