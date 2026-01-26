import { PartialType } from '@nestjs/swagger';
import { CreateAreaRequestDto } from './create-area-request.dto';

export class UpdateAreaRequestDto extends PartialType(
  CreateAreaRequestDto,
) {}
