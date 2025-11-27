import { PartialType } from '@nestjs/swagger';
import { CreatePointRequestDto } from './create-point-request.dto';

export class UpdatePointRequestDto extends PartialType(
  CreatePointRequestDto,
) {}
